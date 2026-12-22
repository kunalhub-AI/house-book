import { env } from '../config/env.mjs';
import { getDb } from '../db/sqlite.mjs';
import {
  formatPropertyPrice,
  getDatabaseStats,
  upsertPropertyRecord,
} from './propertyService.mjs';
import { broadcastSseEvent } from '../utils/realtime.mjs';

export function getProviderConfig() {
  if (env.providers.rentcastApiKey) {
    return {
      configured: true,
      type: 'rentcast',
      name: 'RentCast Live Real Estate API',
    };
  }
  if (env.providers.rapidApiKey && env.providers.rapidApiUrl) {
    return {
      configured: true,
      type: 'rapidapi',
      name: env.providers.rapidApiName,
    };
  }
  if (env.providers.customApiUrl) {
    return {
      configured: true,
      type: 'custom',
      name: env.providers.customApiName,
    };
  }
  return {
    configured: false,
    type: 'none',
    name: 'Local SQLite Database (Demo + Direct Submissions)',
  };
}

function recordSyncRun({ providerName, status, fetchedCount = 0, upsertedCount = 0, errorMessage = null }) {
  const db = getDb();
  db.prepare(`
    INSERT INTO sync_runs (provider_name, status, fetched_count, upserted_count, error_message, synced_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    providerName,
    status,
    fetchedCount,
    upsertedCount,
    errorMessage,
    new Date().toISOString()
  );
}

function normalizeCategory(rawType = '', listingStatus = 'buy') {
  const t = String(rawType).toLowerCase();
  if (listingStatus === 'commercial' || t.includes('commercial') || t.includes('office') || t.includes('retail')) {
    return 'Commercial Spaces';
  }
  if (t.includes('penthouse')) return 'Penthouses';
  if (t.includes('villa')) return 'Luxury Villas';
  if (t.includes('studio')) return 'Studio Apartments';
  if (t.includes('apartment') || t.includes('condo') || t.includes('flat')) {
    return 'Modern Apartments';
  }
  return 'Independent Houses';
}

function normalizeExternalListing(raw, providerName, fallbackStatus = 'buy') {
  const externalId = String(
    raw.id || raw.listingId || raw.propertyId || raw.formattedAddress || ''
  ).trim();
  if (!externalId) return null;

  const listingStatus =
    raw.listingStatus === 'rent' || raw.listingType === 'Rental'
      ? 'rent'
      : raw.listingStatus === 'commercial' ||
        String(raw.propertyType || '').toLowerCase().includes('commercial')
      ? 'commercial'
      : fallbackStatus;

  const city = raw.city || 'Unknown City';
  const state = raw.state || '';
  const location = raw.location || (state ? `${city}, ${state}` : city);
  const price = Number(raw.price || raw.listPrice || 0);
  const currency = raw.currency || 'USD';
  const category = normalizeCategory(raw.category || raw.propertyType, listingStatus);

  const livePhotos = Array.isArray(raw.photos)
    ? raw.photos.filter((u) => typeof u === 'string' && u.startsWith('http'))
    : typeof raw.image === 'string' && raw.image.startsWith('http')
    ? [raw.image]
    : [];

  const primaryPhoto = livePhotos[0] || '';
  const createdAt =
    raw.createdAt || raw.listedDate || raw.createdDate || new Date().toISOString();

  return {
    id: `live-${externalId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48)}`,
    slug: `live-${externalId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48)}`,
    externalKey: `${providerName}:${externalId}`,
    title: raw.title || raw.formattedAddress || `${category} in ${city}`,
    subtitle: raw.subtitle || `${category} listed via ${providerName}`,
    location,
    city,
    state,
    neighborhood: raw.neighborhood || raw.county || city,
    address: raw.address || raw.formattedAddress || location,
    price,
    currency,
    priceFormatted:
      raw.priceFormatted || formatPropertyPrice(price, currency, listingStatus),
    listingStatus,
    category,
    availability: raw.status || raw.availability || 'Available',
    bedrooms: Number(raw.bedrooms ?? 0),
    bathrooms: Number(raw.bathrooms ?? 1),
    areaSqFt: Number(raw.areaSqFt || raw.squareFootage || 1200),
    lotSizeSqFt: raw.lotSize ? Number(raw.lotSize) : undefined,
    yearBuilt: Number(raw.yearBuilt || new Date().getFullYear()),
    parkingSpaces: Number(raw.parkingSpaces || 1),
    featured: false,
    badge: 'Verified Live API',
    image: primaryPhoto,
    gallery: livePhotos,
    description:
      raw.description ||
      `Verified real-time ${category.toLowerCase()} listing in ${location}, sourced directly from ${providerName}.`,
    architecturalHighlights: raw.highlights || [
      `Verified real-time availability (${raw.status || 'Active'})`,
      `Sourced directly from ${providerName}`,
    ],
    amenities: raw.amenities || ['Verified Listing', 'Real-Time Pricing'],
    features: [
      { label: 'Data Provider', value: providerName },
      { label: 'Property Type', value: raw.propertyType || category },
      { label: 'Status', value: raw.status || 'Active' },
    ],
    neighborhoodHighlights: {
      walkScore: Number(raw.walkScore || 80),
      transitScore: Number(raw.transitScore || 72),
      summary: `Live verified listing positioned in ${location}.`,
      nearby: [],
    },
    agentId: 'agent-eleanor',
    dataSource: 'live_api',
    photoSource: primaryPhoto ? 'live_api' : 'unsplash_demo',
    providerName,
    createdAt,
  };
}

export async function syncExternalProvider() {
  const config = getProviderConfig();

  if (!config.configured) {
    const stats = getDatabaseStats(config);
    return {
      synced: false,
      configured: false,
      providerName: config.name,
      fetchedCount: 0,
      upsertedCount: 0,
      message:
        'No external real estate API key is configured in .env. Running on local SQLite database with curated showcase listings and live submissions.',
      stats,
    };
  }

  try {
    let rawItems = [];

    if (config.type === 'rentcast') {
      const headers = {
        'X-Api-Key': env.providers.rentcastApiKey,
        Accept: 'application/json',
      };
      const [saleRes, rentRes] = await Promise.all([
        fetch(
          `https://api.rentcast.io/v1/listings/sale?status=Active&limit=${env.syncBatchLimit}`,
          { headers }
        ),
        fetch(
          `https://api.rentcast.io/v1/listings/rental/long-term?status=Active&limit=${env.syncBatchLimit}`,
          { headers }
        ),
      ]);
      if (saleRes.ok) {
        const sales = await saleRes.json();
        if (Array.isArray(sales)) {
          rawItems.push(...sales.map((item) => ({ ...item, listingStatus: 'buy' })));
        }
      }
      if (rentRes.ok) {
        const rentals = await rentRes.json();
        if (Array.isArray(rentals)) {
          rawItems.push(...rentals.map((item) => ({ ...item, listingStatus: 'rent' })));
        }
      }
    } else if (config.type === 'rapidapi') {
      const res = await fetch(env.providers.rapidApiUrl, {
        headers: {
          'X-RapidAPI-Key': env.providers.rapidApiKey,
          ...(env.providers.rapidApiHost
            ? { 'X-RapidAPI-Host': env.providers.rapidApiHost }
            : {}),
          Accept: 'application/json',
        },
      });
      if (!res.ok) throw new Error(`RapidAPI responded with HTTP ${res.status}`);
      const payload = await res.json();
      rawItems = Array.isArray(payload)
        ? payload
        : payload.listings || payload.properties || payload.data || [];
    } else if (config.type === 'custom') {
      const headers = { Accept: 'application/json' };
      if (env.providers.customApiKey) {
        headers.Authorization = `Bearer ${env.providers.customApiKey}`;
      }
      const res = await fetch(env.providers.customApiUrl, { headers });
      if (!res.ok) throw new Error(`Provider API responded with HTTP ${res.status}`);
      const payload = await res.json();
      rawItems = Array.isArray(payload)
        ? payload
        : payload.items || payload.properties || payload.data || [];
    }

    let upsertedCount = 0;
    for (const raw of rawItems) {
      const normalized = normalizeExternalListing(
        raw,
        config.name,
        raw.listingStatus || 'buy'
      );
      if (normalized && normalized.image) {
        upsertPropertyRecord(normalized);
        upsertedCount += 1;
      }
    }

    recordSyncRun({
      providerName: config.name,
      status: 'success',
      fetchedCount: rawItems.length,
      upsertedCount,
    });

    const stats = getDatabaseStats(config);
    const result = {
      synced: true,
      configured: true,
      providerName: config.name,
      fetchedCount: rawItems.length,
      upsertedCount,
      message: `Synced ${upsertedCount} verified listings from ${config.name}.`,
      stats,
    };

    if (upsertedCount > 0) {
      broadcastSseEvent('properties_synced', result);
    }
    return result;
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown provider error';
    recordSyncRun({
      providerName: config.name,
      status: 'error',
      errorMessage,
    });
    return {
      synced: false,
      configured: true,
      providerName: config.name,
      fetchedCount: 0,
      upsertedCount: 0,
      error: errorMessage,
      message: `Failed to sync with ${config.name}: ${errorMessage}`,
      stats: getDatabaseStats(config),
    };
  }
}
