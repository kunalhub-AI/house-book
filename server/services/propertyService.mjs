import { env } from '../config/env.mjs';
import { getDb } from '../db/sqlite.mjs';
import { mirrorPropertyToSupabase } from '../db/supabase.mjs';
import { broadcastSseEvent } from '../utils/realtime.mjs';
import { badRequest, notFound } from '../middleware/errorHandler.mjs';

export const PROPERTY_CATEGORIES = [
  'Luxury Villas',
  'Modern Apartments',
  'Independent Houses',
  'Penthouses',
  'Commercial Spaces',
  'Studio Apartments',
];

function isWithinNewWindow(isoDate) {
  const parsed = Date.parse(isoDate);
  if (Number.isNaN(parsed)) return false;
  return Date.now() - parsed <= env.newWindowDays * 24 * 60 * 60 * 1000;
}

export function getCategoryFallback(category = '') {
  const c = String(category).toLowerCase();
  if (c.includes('villa')) return '/images/fallbacks/villa.jpg';
  if (c.includes('penthouse')) return '/images/fallbacks/penthouse.jpg';
  if (c.includes('commercial')) return '/images/fallbacks/commercial.jpg';
  if (c.includes('studio')) return '/images/fallbacks/studio.jpg';
  if (c.includes('apartment')) return '/images/fallbacks/apartment.jpg';
  return '/images/fallbacks/house.jpg';
}

export function formatPropertyPrice(price, currency = 'USD', status = 'buy') {
  const n = Number(price) || 0;
  if (currency === 'INR') {
    if (status === 'rent' || status === 'commercial') {
      return `₹${n.toLocaleString('en-IN')} / mo`;
    }
    if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
    if (n >= 100000) return `₹${(n / 100000).toFixed(2)} L`;
    return `₹${n.toLocaleString('en-IN')}`;
  }
  const formatted = n.toLocaleString('en-US');
  return status === 'rent' || status === 'commercial' ? `$${formatted} / mo` : `$${formatted}`;
}

export function mapRowToProperty(row) {
  const safeParse = (raw, fallback) => {
    try {
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  };

  const fallbackImg = getCategoryFallback(row.category);
  const resolvedImage =
    typeof row.image === 'string' &&
    (row.image.startsWith('https://') || row.image.startsWith('/'))
      ? row.image
      : fallbackImg;

  const parsedGallery = safeParse(row.gallery_json, [resolvedImage]);
  const cleanedGallery = Array.from(
    new Set(
      [resolvedImage, ...(Array.isArray(parsedGallery) ? parsedGallery : [])].filter(
        (u) => typeof u === 'string' && (u.startsWith('https://') || u.startsWith('/'))
      )
    )
  );

  return {
    id: row.id,
    slug: row.slug,
    externalKey: row.external_key,
    title: row.title,
    subtitle: row.subtitle,
    location: row.location,
    city: row.city,
    state: row.state || undefined,
    neighborhood: row.neighborhood,
    address: row.address,
    price: row.price,
    currency: row.currency,
    priceFormatted: row.price_formatted,
    listingStatus: row.listing_status,
    category: row.category,
    availability: row.availability,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    areaSqFt: row.area_sqft,
    lotSizeSqFt: row.lot_size_sqft ?? undefined,
    yearBuilt: row.year_built,
    parkingSpaces: row.parking_spaces,
    featured: Boolean(row.featured),
    isPropertyOfTheWeek: Boolean(row.is_property_of_the_week),
    badge: row.badge || undefined,
    image: resolvedImage,
    gallery: cleanedGallery.length > 0 ? cleanedGallery : [resolvedImage],
    description: row.description,
    architecturalHighlights: safeParse(row.highlights_json, []),
    amenities: safeParse(row.amenities_json, []),
    features: safeParse(row.features_json, []),
    neighborhoodHighlights: safeParse(row.neighborhood_json, {
      walkScore: 80,
      transitScore: 70,
      summary: '',
      nearby: [],
    }),
    agentId: row.agent_id,
    listedDate: String(row.created_at).slice(0, 10),
    createdAt: row.created_at,
    isNew: isWithinNewWindow(row.created_at),
    dataSource: row.data_source,
    photoSource: row.photo_source,
    providerName: row.provider_name || undefined,
  };
}

export function getPropertyById(id) {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM properties WHERE id = ? OR slug = ? LIMIT 1')
    .get(id, id);
  return row ? mapRowToProperty(row) : null;
}

export function getSimilarProperties(property, limit = 3) {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT * FROM properties
       WHERE id != ?
       ORDER BY
         CASE WHEN location = ? AND category = ? THEN 0
              WHEN category = ? THEN 1
              WHEN location = ? THEN 2
              ELSE 3 END,
         created_at DESC
       LIMIT ?`
    )
    .all(
      property.id,
      property.location,
      property.category,
      property.category,
      property.location,
      limit
    );
  return rows.map(mapRowToProperty);
}

export function queryProperties(filters = {}) {
  const db = getDb();
  const clauses = [];
  const params = [];

  if (filters.search && String(filters.search).trim()) {
    const pattern = `%${String(filters.search).trim().toLowerCase()}%`;
    clauses.push(`(
      LOWER(title) LIKE ? OR
      LOWER(location) LIKE ? OR
      LOWER(city) LIKE ? OR
      LOWER(state) LIKE ? OR
      LOWER(neighborhood) LIKE ? OR
      LOWER(category) LIKE ? OR
      LOWER(description) LIKE ?
    )`);
    params.push(pattern, pattern, pattern, pattern, pattern, pattern, pattern);
  }

  if (filters.location && String(filters.location).trim()) {
    const loc = String(filters.location).trim().toLowerCase();
    const cityPart = loc.split(',')[0].trim();
    clauses.push('(LOWER(location) = ? OR LOWER(city) = ? OR LOWER(location) LIKE ?)');
    params.push(loc, cityPart, `%${loc}%`);
  }

  if (filters.status && filters.status !== 'all') {
    if (filters.status === 'commercial') {
      clauses.push("(listing_status = 'commercial' OR category = 'Commercial Spaces')");
    } else {
      clauses.push('listing_status = ?');
      params.push(filters.status);
    }
  }

  if (filters.category && filters.category !== 'all') {
    clauses.push('category = ?');
    params.push(filters.category);
  }

  if (filters.minPrice !== undefined && filters.minPrice !== '') {
    const n = Number(filters.minPrice);
    if (!Number.isNaN(n)) {
      clauses.push('price >= ?');
      params.push(n);
    }
  }

  if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
    const n = Number(filters.maxPrice);
    if (!Number.isNaN(n)) {
      clauses.push('price <= ?');
      params.push(n);
    }
  }

  if (filters.bedrooms !== undefined && filters.bedrooms !== '') {
    const n = Number(filters.bedrooms);
    if (!Number.isNaN(n)) {
      clauses.push('bedrooms >= ?');
      params.push(n);
    }
  }

  if (filters.bathrooms !== undefined && filters.bathrooms !== '') {
    const n = Number(filters.bathrooms);
    if (!Number.isNaN(n)) {
      clauses.push('bathrooms >= ?');
      params.push(n);
    }
  }

  if (filters.minArea !== undefined && filters.minArea !== '') {
    const n = Number(filters.minArea);
    if (!Number.isNaN(n)) {
      clauses.push('area_sqft >= ?');
      params.push(n);
    }
  }

  if (filters.maxArea !== undefined && filters.maxArea !== '') {
    const n = Number(filters.maxArea);
    if (!Number.isNaN(n)) {
      clauses.push('area_sqft <= ?');
      params.push(n);
    }
  }

  if (filters.onlyNew === 'true' || filters.onlyNew === true) {
    const cutoff = new Date(
      Date.now() - env.newWindowDays * 24 * 60 * 60 * 1000
    ).toISOString();
    clauses.push('created_at >= ?');
    params.push(cutoff);
  }

  const whereSql = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';

  let orderSql =
    "ORDER BY CASE WHEN data_source = 'live_api' THEN 0 WHEN data_source = 'live_db' THEN 1 ELSE 2 END, featured DESC, created_at DESC";
  switch (filters.sort) {
    case 'newest':
      orderSql = 'ORDER BY created_at DESC';
      break;
    case 'price-asc':
      orderSql = 'ORDER BY price ASC';
      break;
    case 'price-desc':
      orderSql = 'ORDER BY price DESC';
      break;
    case 'area-desc':
      orderSql = 'ORDER BY area_sqft DESC';
      break;
    case 'featured':
    default:
      break;
  }

  const page = Math.max(1, Number(filters.page) || 1);
  const pageSize = Math.min(48, Math.max(1, Number(filters.pageSize) || 12));
  const offset = (page - 1) * pageSize;

  const countRow = db
    .prepare(`SELECT COUNT(*) AS total FROM properties ${whereSql}`)
    .get(...params);
  const total = Number(countRow?.total || 0);

  const rows = db
    .prepare(`SELECT * FROM properties ${whereSql} ${orderSql} LIMIT ? OFFSET ?`)
    .all(...params, pageSize, offset);

  return {
    items: rows.map(mapRowToProperty),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export function getFeaturedBundle() {
  const db = getDb();
  const featuredRows = db
    .prepare('SELECT * FROM properties WHERE featured = 1 ORDER BY created_at DESC LIMIT 6')
    .all();
  const potwRow = db
    .prepare('SELECT * FROM properties WHERE is_property_of_the_week = 1 LIMIT 1')
    .get();

  return {
    featured: featuredRows.map(mapRowToProperty),
    propertyOfTheWeek: potwRow
      ? mapRowToProperty(potwRow)
      : featuredRows[0]
      ? mapRowToProperty(featuredRows[0])
      : null,
  };
}

export function getDatabaseLocations() {
  const db = getDb();
  const rows = db
    .prepare('SELECT DISTINCT location FROM properties ORDER BY location ASC')
    .all();
  return rows.map((r) => r.location);
}

export function getDatabaseStats(providerInfo) {
  const db = getDb();
  const cutoff = new Date(
    Date.now() - env.newWindowDays * 24 * 60 * 60 * 1000
  ).toISOString();

  const totals = db
    .prepare(
      `SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS new_count,
        SUM(CASE WHEN data_source = 'live_api' THEN 1 ELSE 0 END) AS live_api_count,
        SUM(CASE WHEN data_source = 'live_db' THEN 1 ELSE 0 END) AS live_db_count,
        SUM(CASE WHEN data_source = 'demo' THEN 1 ELSE 0 END) AS demo_count
      FROM properties`
    )
    .get(cutoff);

  const catRows = db
    .prepare('SELECT category, COUNT(*) AS cnt FROM properties GROUP BY category')
    .all();

  const categoryCounts = {};
  for (const c of PROPERTY_CATEGORIES) categoryCounts[c] = 0;
  for (const r of catRows) {
    categoryCounts[r.category] = Number(r.cnt || 0);
  }

  const lastSync = db
    .prepare("SELECT synced_at FROM sync_runs WHERE status = 'success' ORDER BY id DESC LIMIT 1")
    .get();

  const locRow = db
    .prepare('SELECT COUNT(DISTINCT location) AS cnt FROM properties')
    .get();

  return {
    totalListings: Number(totals?.total || 0),
    newPropertiesCount: Number(totals?.new_count || 0),
    newWindowDays: env.newWindowDays,
    liveApiListings: Number(totals?.live_api_count || 0),
    liveDbListings: Number(totals?.live_db_count || 0),
    demoListings: Number(totals?.demo_count || 0),
    targetInventory: env.targetInventory,
    providerConfigured: Boolean(providerInfo?.configured),
    providerName: providerInfo?.name || 'Local SQLite Database',
    lastSyncedAt: lastSync?.synced_at || null,
    categoryCounts,
    availableLocationsCount: Number(locRow?.cnt || 0),
  };
}

export function upsertPropertyRecord(prop) {
  const db = getDb();
  const now = new Date().toISOString();
  const createdAt = prop.createdAt || now;
  const externalKey = prop.externalKey || `${prop.dataSource || 'live_db'}:${prop.id}`;

  db.prepare(`
    INSERT INTO properties (
      id, slug, external_key, title, subtitle, location, city, state, neighborhood, address,
      price, currency, price_formatted, listing_status, category, availability,
      bedrooms, bathrooms, area_sqft, lot_size_sqft, year_built, parking_spaces,
      featured, is_property_of_the_week, badge, image, gallery_json, description,
      highlights_json, amenities_json, features_json, neighborhood_json,
      agent_id, data_source, photo_source, provider_name, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?
    )
    ON CONFLICT(external_key) DO UPDATE SET
      title = excluded.title,
      subtitle = excluded.subtitle,
      location = excluded.location,
      city = excluded.city,
      state = excluded.state,
      neighborhood = excluded.neighborhood,
      address = excluded.address,
      price = excluded.price,
      currency = excluded.currency,
      price_formatted = excluded.price_formatted,
      listing_status = excluded.listing_status,
      category = excluded.category,
      availability = excluded.availability,
      bedrooms = excluded.bedrooms,
      bathrooms = excluded.bathrooms,
      area_sqft = excluded.area_sqft,
      image = excluded.image,
      gallery_json = excluded.gallery_json,
      description = excluded.description,
      updated_at = excluded.updated_at
  `).run(
    prop.id,
    prop.slug || prop.id,
    externalKey,
    prop.title,
    prop.subtitle || `${prop.category} in ${prop.location}`,
    prop.location,
    prop.city || prop.location.split(',')[0].trim(),
    prop.state || (prop.location.includes(',') ? prop.location.split(',')[1].trim() : ''),
    prop.neighborhood || 'Prime Enclave',
    prop.address || prop.location,
    Number(prop.price) || 0,
    prop.currency || 'USD',
    prop.priceFormatted,
    prop.listingStatus || 'buy',
    prop.category || 'Luxury Villas',
    prop.availability || 'Available',
    Number(prop.bedrooms) || 0,
    Number(prop.bathrooms) || 1,
    Number(prop.areaSqFt) || 1200,
    prop.lotSizeSqFt ?? null,
    Number(prop.yearBuilt) || new Date().getFullYear(),
    Number(prop.parkingSpaces) || 1,
    prop.featured ? 1 : 0,
    prop.isPropertyOfTheWeek ? 1 : 0,
    prop.badge ?? null,
    prop.image,
    JSON.stringify(prop.gallery && prop.gallery.length ? prop.gallery : [prop.image]),
    prop.description || '',
    JSON.stringify(prop.architecturalHighlights || []),
    JSON.stringify(prop.amenities || []),
    JSON.stringify(prop.features || []),
    JSON.stringify(
      prop.neighborhoodHighlights || {
        walkScore: 82,
        transitScore: 74,
        summary: `Verified property located in ${prop.location}.`,
        nearby: [],
      }
    ),
    prop.agentId || 'agent-eleanor',
    prop.dataSource || 'live_db',
    prop.photoSource || 'unsplash_demo',
    prop.providerName || 'ESTATELY Live Database',
    createdAt,
    now
  );

  return getPropertyById(prop.id);
}

export async function createDirectListing(input, providerInfo) {
  const title = String(input.title || '').trim();
  const location = String(input.location || '').trim();
  const numericPrice = Number(String(input.price ?? '').replace(/[^0-9.]/g, ''));

  if (!title || title.length < 3) {
    throw badRequest('Property title must be at least 3 characters long');
  }
  if (!location) {
    throw badRequest('Property location is required');
  }
  if (!numericPrice || Number.isNaN(numericPrice) || numericPrice < 1000) {
    throw badRequest('A valid asking price (>= 1,000) is required');
  }

  const category = PROPERTY_CATEGORIES.includes(input.category)
    ? input.category
    : 'Luxury Villas';
  const listingStatus = ['buy', 'rent', 'commercial'].includes(input.listingStatus)
    ? input.listingStatus
    : category === 'Commercial Spaces'
    ? 'commercial'
    : 'buy';
  const currency = input.currency === 'INR' ? 'INR' : 'USD';

  const id = `live-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const hasCustomImage =
    typeof input.image === 'string' &&
    (input.image.trim().startsWith('https://') || input.image.trim().startsWith('/'));
  const imageUrl = hasCustomImage ? input.image.trim() : getCategoryFallback(category);
  const photoSource =
    hasCustomImage && !imageUrl.includes('unsplash.com') && !imageUrl.startsWith('/images/fallbacks')
      ? 'live_api'
      : 'unsplash_demo';

  const created = upsertPropertyRecord({
    id,
    slug: id,
    externalKey: `live_db:${id}`,
    title,
    subtitle: input.subtitle || `Direct verified listing in ${location}`,
    location,
    city: location.split(',')[0].trim(),
    state: location.includes(',') ? location.split(',')[1].trim() : '',
    neighborhood: input.neighborhood || 'Prime District',
    address: input.address || location,
    price: numericPrice,
    currency,
    priceFormatted: formatPropertyPrice(numericPrice, currency, listingStatus),
    listingStatus,
    category,
    availability: input.availability || 'Available',
    bedrooms: Math.max(0, Number(input.bedrooms) || 0),
    bathrooms: Math.max(1, Number(input.bathrooms) || 1),
    areaSqFt: Math.max(200, Number(input.areaSqFt) || 2400),
    yearBuilt: Number(input.yearBuilt) || new Date().getFullYear(),
    parkingSpaces: Math.max(0, Number(input.parkingSpaces) || 2),
    featured: false,
    badge: 'Verified Direct',
    image: imageUrl,
    gallery: [
      imageUrl,
      '/images/interiors/interior-01.jpg',
      '/images/interiors/interior-06.jpg',
      '/images/interiors/interior-05.jpg',
    ],
    description:
      (typeof input.description === 'string' && input.description.trim()) ||
      `Newly listed ${category.toLowerCase()} in ${location}, verified directly via ESTATELY Real-Time Advisory.`,
    architecturalHighlights: [
      'Submitted directly to the ESTATELY live property database',
      'Verified pricing and direct owner representation',
    ],
    amenities: ['Verified Direct Listing', 'Private Viewing Available', 'Dedicated Parking'],
    features: [
      { label: 'Listing Source', value: 'ESTATELY Live Database' },
      { label: 'Category', value: category },
      { label: 'Availability', value: input.availability || 'Available' },
    ],
    agentId: 'agent-eleanor',
    dataSource: 'live_db',
    photoSource,
    providerName: 'ESTATELY Live Database',
    createdAt: new Date().toISOString(),
  });

  // Fire-and-forget Supabase mirror when configured
  mirrorPropertyToSupabase(created).catch(() => {});

  const stats = getDatabaseStats(providerInfo);
  broadcastSseEvent('property_added', { property: created, stats });
  return { property: created, stats };
}

export function updatePropertyById(id, patch, providerInfo) {
  const existing = getPropertyById(id);
  if (!existing) throw notFound(`Property "${id}" not found`);

  const nextStatus = ['buy', 'rent', 'commercial'].includes(patch.listingStatus)
    ? patch.listingStatus
    : existing.listingStatus;
  const nextCurrency = patch.currency === 'INR' || patch.currency === 'USD'
    ? patch.currency
    : existing.currency;
  const nextPrice =
    patch.price !== undefined && !Number.isNaN(Number(patch.price))
      ? Number(patch.price)
      : existing.price;

  const updated = upsertPropertyRecord({
    ...existing,
    title: patch.title ? String(patch.title).trim() : existing.title,
    location: patch.location ? String(patch.location).trim() : existing.location,
    category: PROPERTY_CATEGORIES.includes(patch.category) ? patch.category : existing.category,
    listingStatus: nextStatus,
    currency: nextCurrency,
    price: nextPrice,
    priceFormatted:
      patch.priceFormatted || formatPropertyPrice(nextPrice, nextCurrency, nextStatus),
    availability: patch.availability ? String(patch.availability) : existing.availability,
    bedrooms: patch.bedrooms !== undefined ? Number(patch.bedrooms) : existing.bedrooms,
    bathrooms: patch.bathrooms !== undefined ? Number(patch.bathrooms) : existing.bathrooms,
    areaSqFt: patch.areaSqFt !== undefined ? Number(patch.areaSqFt) : existing.areaSqFt,
    description: patch.description !== undefined ? String(patch.description) : existing.description,
    image:
      typeof patch.image === 'string' &&
      (patch.image.startsWith('https://') || patch.image.startsWith('/'))
        ? patch.image
        : existing.image,
  });

  const stats = getDatabaseStats(providerInfo);
  return { property: updated, stats };
}

export function deletePropertyById(id, providerInfo) {
  const existing = getPropertyById(id);
  if (!existing) throw notFound(`Property "${id}" not found`);

  const db = getDb();
  db.prepare('DELETE FROM properties WHERE id = ?').run(existing.id);

  const stats = getDatabaseStats(providerInfo);
  broadcastSseEvent('property_removed', { id: existing.id, stats });
  return { deletedId: existing.id, stats };
}
