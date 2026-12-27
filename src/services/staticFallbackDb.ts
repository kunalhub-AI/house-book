import { seedDemoProperties, type SeedPropertyRecord } from '../../server/db/seedData.mjs';
import {
  DatabaseStats,
  ListingStatus,
  PaginatedPropertiesResponse,
  Property,
  PropertyCategory,
} from '../types';
import { getCategoryFallbackImage } from '../utils/imageHelpers';
import type {
  AuthResponse,
  CreateListingPayload,
  InquiryPayload,
  PropertyQueryParams,
  SyncResponse,
} from './propertyApi';

const CUSTOM_PROPERTIES_KEY = 'estately_static_properties_v1';
const STATIC_USERS_KEY = 'estately_static_users_v1';
const STATIC_INQUIRIES_KEY = 'estately_static_inquiries_v1';
const STATIC_NEWSLETTER_KEY = 'estately_static_newsletter_v1';
const NEW_WINDOW_DAYS = 14;
const TARGET_INVENTORY = 20500;

const ALL_CATEGORIES: PropertyCategory[] = [
  'Luxury Villas',
  'Modern Apartments',
  'Independent Houses',
  'Penthouses',
  'Commercial Spaces',
  'Studio Apartments',
];

interface StoredStaticUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'client' | 'agent' | 'admin';
  createdAt: string;
}

function isWithinNewWindow(isoDate: string): boolean {
  const parsed = Date.parse(isoDate);
  if (Number.isNaN(parsed)) return false;
  return Date.now() - parsed <= NEW_WINDOW_DAYS * 24 * 60 * 60 * 1000;
}

function normalizeSeedProperty(raw: SeedPropertyRecord): Property {
  const createdAt = raw.createdAt || new Date().toISOString();
  const image = raw.image || getCategoryFallbackImage(raw.category);
  const gallery =
    Array.isArray(raw.gallery) && raw.gallery.length > 0 ? raw.gallery : [image];

  return {
    ...raw,
    image,
    gallery,
    createdAt,
    listedDate: raw.listedDate || createdAt.slice(0, 10),
    isNew: isWithinNewWindow(createdAt),
  };
}

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocalJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota / private mode issues
  }
}

function getAllStaticProperties(): Property[] {
  const custom = readLocalJson<Property[]>(CUSTOM_PROPERTIES_KEY, []).map((p) => ({
    ...p,
    isNew: isWithinNewWindow(p.createdAt),
  }));
  const seeded = seedDemoProperties.map(normalizeSeedProperty);
  const seen = new Set<string>();
  const combined: Property[] = [];

  for (const item of [...custom, ...seeded]) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      combined.push(item);
    }
  }
  return combined;
}

export function formatStaticPrice(
  price: number,
  currency: 'INR' | 'USD' = 'USD',
  status: ListingStatus = 'buy'
): string {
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
  return status === 'rent' || status === 'commercial'
    ? `$${formatted} / mo`
    : `$${formatted}`;
}

export function getStaticDatabaseStats(): DatabaseStats {
  const all = getAllStaticProperties();
  const categoryCounts: Record<PropertyCategory, number> = {
    'Luxury Villas': 0,
    'Modern Apartments': 0,
    'Independent Houses': 0,
    Penthouses: 0,
    'Commercial Spaces': 0,
    'Studio Apartments': 0,
  };

  let newCount = 0;
  let liveApiCount = 0;
  let liveDbCount = 0;
  let demoCount = 0;
  const locations = new Set<string>();

  for (const p of all) {
    if (isWithinNewWindow(p.createdAt)) newCount += 1;
    if (p.dataSource === 'live_api') liveApiCount += 1;
    else if (p.dataSource === 'live_db') liveDbCount += 1;
    else demoCount += 1;

    if (p.category in categoryCounts) {
      categoryCounts[p.category] += 1;
    }
    if (p.location) locations.add(p.location);
  }

  return {
    totalListings: all.length,
    newPropertiesCount: newCount,
    newWindowDays: NEW_WINDOW_DAYS,
    liveApiListings: liveApiCount,
    liveDbListings: liveDbCount,
    demoListings: demoCount,
    targetInventory: TARGET_INVENTORY,
    providerConfigured: false,
    providerName: 'ESTATELY Architectural Showcase',
    lastSyncedAt: new Date().toISOString(),
    categoryCounts,
    availableLocationsCount: locations.size,
  };
}

export function getStaticLocations(): string[] {
  const all = getAllStaticProperties();
  return Array.from(new Set(all.map((p) => p.location).filter(Boolean))).sort();
}

export function getStaticFeaturedBundle(): {
  featured: Property[];
  propertyOfTheWeek: Property | null;
  stats: DatabaseStats;
} {
  const all = getAllStaticProperties();
  const featured = [...all]
    .filter((p) => p.featured)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6);

  const potw =
    all.find((p) => p.isPropertyOfTheWeek) || featured[0] || all[0] || null;

  return {
    featured: featured.length > 0 ? featured : all.slice(0, 6),
    propertyOfTheWeek: potw,
    stats: getStaticDatabaseStats(),
  };
}

export function getStaticPropertyById(id: string): {
  property: Property;
  similar: Property[];
} {
  const all = getAllStaticProperties();
  const found = all.find((p) => p.id === id || p.slug === id);
  if (!found) {
    throw new Error(`Property "${id}" not found`);
  }

  const similar = [...all]
    .filter((p) => p.id !== found.id)
    .sort((a, b) => {
      const rank = (item: Property) => {
        if (item.location === found.location && item.category === found.category) return 0;
        if (item.category === found.category) return 1;
        if (item.location === found.location) return 2;
        return 3;
      };
      const diff = rank(a) - rank(b);
      return diff !== 0 ? diff : b.createdAt.localeCompare(a.createdAt);
    })
    .slice(0, 3);

  return { property: found, similar };
}

export function queryStaticProperties(
  params: PropertyQueryParams = {}
): PaginatedPropertiesResponse {
  let filtered = getAllStaticProperties();

  if (params.search && params.search.trim()) {
    const q = params.search.trim().toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        (p.state && p.state.toLowerCase().includes(q)) ||
        p.neighborhood.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }

  if (params.location && params.location.trim()) {
    const loc = params.location.trim().toLowerCase();
    const cityPart = loc.split(',')[0].trim();
    filtered = filtered.filter(
      (p) =>
        p.location.toLowerCase() === loc ||
        p.city.toLowerCase() === cityPart ||
        p.location.toLowerCase().includes(loc)
    );
  }

  if (params.status && params.status !== 'all') {
    if (params.status === 'commercial') {
      filtered = filtered.filter(
        (p) =>
          p.listingStatus === 'commercial' || p.category === 'Commercial Spaces'
      );
    } else {
      filtered = filtered.filter((p) => p.listingStatus === params.status);
    }
  }

  if (params.category && params.category !== 'all') {
    filtered = filtered.filter((p) => p.category === params.category);
  }

  if (params.minPrice !== undefined && params.minPrice !== '') {
    const n = Number(params.minPrice);
    if (!Number.isNaN(n)) filtered = filtered.filter((p) => p.price >= n);
  }

  if (params.maxPrice !== undefined && params.maxPrice !== '') {
    const n = Number(params.maxPrice);
    if (!Number.isNaN(n)) filtered = filtered.filter((p) => p.price <= n);
  }

  if (params.bedrooms !== undefined && params.bedrooms !== '') {
    const n = Number(params.bedrooms);
    if (!Number.isNaN(n)) filtered = filtered.filter((p) => p.bedrooms >= n);
  }

  if (params.bathrooms !== undefined && params.bathrooms !== '') {
    const n = Number(params.bathrooms);
    if (!Number.isNaN(n)) filtered = filtered.filter((p) => p.bathrooms >= n);
  }

  if (params.minArea !== undefined && params.minArea !== '') {
    const n = Number(params.minArea);
    if (!Number.isNaN(n)) filtered = filtered.filter((p) => p.areaSqFt >= n);
  }

  if (params.maxArea !== undefined && params.maxArea !== '') {
    const n = Number(params.maxArea);
    if (!Number.isNaN(n)) filtered = filtered.filter((p) => p.areaSqFt <= n);
  }

  if (params.onlyNew) {
    filtered = filtered.filter((p) => isWithinNewWindow(p.createdAt));
  }

  const sourceRank = (p: Property) =>
    p.dataSource === 'live_api' ? 0 : p.dataSource === 'live_db' ? 1 : 2;

  switch (params.sort) {
    case 'newest':
      filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
    case 'price-asc':
      filtered.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      filtered.sort((a, b) => b.price - a.price);
      break;
    case 'area-desc':
      filtered.sort((a, b) => b.areaSqFt - a.areaSqFt);
      break;
    case 'featured':
    default:
      filtered.sort((a, b) => {
        const sr = sourceRank(a) - sourceRank(b);
        if (sr !== 0) return sr;
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      });
      break;
  }

  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = Math.min(48, Math.max(1, Number(params.pageSize) || 12));
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const offset = (page - 1) * pageSize;
  const items = filtered.slice(offset, offset + pageSize);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages,
    stats: getStaticDatabaseStats(),
  };
}

export function createStaticPropertyListing(payload: CreateListingPayload): {
  property: Property;
  stats: DatabaseStats;
} {
  const title = String(payload.title || '').trim();
  const location = String(payload.location || '').trim();
  const numericPrice = Number(payload.price) || 0;

  if (title.length < 3) {
    throw new Error('Property title must be at least 3 characters long');
  }
  if (!location) {
    throw new Error('Property location is required');
  }
  if (numericPrice < 1000) {
    throw new Error('A valid asking price (>= 1,000) is required');
  }

  const category: PropertyCategory = ALL_CATEGORIES.includes(payload.category)
    ? payload.category
    : 'Luxury Villas';
  const listingStatus: ListingStatus = ['buy', 'rent', 'commercial'].includes(
    payload.listingStatus
  )
    ? payload.listingStatus
    : category === 'Commercial Spaces'
    ? 'commercial'
    : 'buy';
  const currency = payload.currency === 'INR' ? 'INR' : 'USD';

  const id = `live-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const now = new Date().toISOString();
  const hasCustomImage =
    typeof payload.image === 'string' &&
    (payload.image.trim().startsWith('https://') ||
      payload.image.trim().startsWith('/'));
  const imageUrl = hasCustomImage
    ? payload.image!.trim()
    : getCategoryFallbackImage(category);

  const created: Property = {
    id,
    slug: id,
    externalKey: `live_db:${id}`,
    title,
    subtitle: `Direct verified listing in ${location}`,
    location,
    city: location.split(',')[0].trim(),
    state: location.includes(',') ? location.split(',')[1].trim() : '',
    neighborhood: 'Prime District',
    address: location,
    price: numericPrice,
    currency,
    priceFormatted: formatStaticPrice(numericPrice, currency, listingStatus),
    listingStatus,
    category,
    availability: payload.availability || 'Available',
    bedrooms: Math.max(0, Number(payload.bedrooms) || 0),
    bathrooms: Math.max(1, Number(payload.bathrooms) || 1),
    areaSqFt: Math.max(200, Number(payload.areaSqFt) || 2400),
    yearBuilt: new Date().getFullYear(),
    parkingSpaces: 2,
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
      (payload.description && payload.description.trim()) ||
      `Newly listed ${category.toLowerCase()} in ${location}, verified directly via ESTATELY Real-Time Advisory.`,
    architecturalHighlights: [
      'Submitted directly to the ESTATELY property catalog',
      'Verified pricing and direct owner representation',
    ],
    amenities: [
      'Verified Direct Listing',
      'Private Viewing Available',
      'Dedicated Parking',
    ],
    features: [
      { label: 'Listing Source', value: 'ESTATELY Direct Catalog' },
      { label: 'Category', value: category },
      { label: 'Availability', value: payload.availability || 'Available' },
    ],
    neighborhoodHighlights: {
      walkScore: 82,
      transitScore: 74,
      summary: `Verified property located in ${location}.`,
      nearby: [],
    },
    agentId: 'agent-eleanor',
    listedDate: now.slice(0, 10),
    createdAt: now,
    isNew: true,
    dataSource: 'live_db',
    photoSource:
      hasCustomImage && !imageUrl.includes('unsplash.com')
        ? 'live_api'
        : 'unsplash_demo',
    providerName: 'ESTATELY Direct Catalog',
  };

  const existingCustom = readLocalJson<Property[]>(CUSTOM_PROPERTIES_KEY, []);
  writeLocalJson(CUSTOM_PROPERTIES_KEY, [created, ...existingCustom]);

  return {
    property: created,
    stats: getStaticDatabaseStats(),
  };
}

export function triggerStaticSync(): SyncResponse {
  const stats = getStaticDatabaseStats();
  return {
    synced: true,
    configured: false,
    providerName: 'ESTATELY Architectural Showcase',
    fetchedCount: stats.totalListings,
    upsertedCount: 0,
    message: `Catalog verified — ${stats.totalListings} curated residences active`,
    stats,
  };
}

function getStoredUsers(): StoredStaticUser[] {
  const saved = readLocalJson<StoredStaticUser[]>(STATIC_USERS_KEY, []);
  const hasDefault = saved.some(
    (u) => u.email.toLowerCase() === 'advisory@estately.com'
  );
  if (!hasDefault) {
    saved.push({
      id: 'user-advisor-default',
      name: 'Eleanor Vance',
      email: 'advisory@estately.com',
      password: 'Estately2026!',
      role: 'admin',
      createdAt: new Date().toISOString(),
    });
  }
  return saved;
}

export function registerStaticAccount(payload: {
  name: string;
  email: string;
  password: string;
}): AuthResponse {
  const name = payload.name.trim() || 'ESTATELY Client';
  const email = payload.email.trim().toLowerCase();
  if (!email || !email.includes('@')) {
    throw new Error('Please provide a valid email address');
  }
  if (!payload.password || payload.password.length < 6) {
    throw new Error('Password must be at least 6 characters');
  }

  const users = getStoredUsers();
  if (users.some((u) => u.email.toLowerCase() === email)) {
    throw new Error('An account with this email already exists');
  }

  const created: StoredStaticUser = {
    id: `user-${Date.now()}`,
    name,
    email,
    password: payload.password,
    role: 'client',
    createdAt: new Date().toISOString(),
  };
  writeLocalJson(STATIC_USERS_KEY, [...users, created]);

  const token = `static-jwt:${created.id}`;
  return {
    user: {
      id: created.id,
      name: created.name,
      email: created.email,
      role: created.role,
      createdAt: created.createdAt,
    },
    token,
  };
}

export function loginStaticAccount(payload: {
  email: string;
  password: string;
}): AuthResponse {
  const email = payload.email.trim().toLowerCase();
  const users = getStoredUsers();
  const match = users.find((u) => u.email.toLowerCase() === email);

  if (!match || match.password !== payload.password) {
    throw new Error('Invalid email or password');
  }

  return {
    user: {
      id: match.id,
      name: match.name,
      email: match.email,
      role: match.role,
      createdAt: match.createdAt,
    },
    token: `static-jwt:${match.id}`,
  };
}

export function getStaticCurrentUser(
  token: string | null
): AuthResponse['user'] {
  if (!token || !token.startsWith('static-jwt:')) {
    throw new Error('Session expired');
  }
  const userId = token.slice('static-jwt:'.length);
  const match = getStoredUsers().find((u) => u.id === userId);
  if (!match) {
    throw new Error('User not found');
  }
  return {
    id: match.id,
    name: match.name,
    email: match.email,
    role: match.role,
    createdAt: match.createdAt,
  };
}

export function submitStaticInquiry(payload: InquiryPayload): {
  inquiry: { id: string };
} {
  const id = `inq-${Date.now()}`;
  const existing = readLocalJson<Array<InquiryPayload & { id: string; createdAt: string }>>(
    STATIC_INQUIRIES_KEY,
    []
  );
  writeLocalJson(STATIC_INQUIRIES_KEY, [
    { ...payload, id, createdAt: new Date().toISOString() },
    ...existing,
  ]);
  return { inquiry: { id } };
}

export function subscribeStaticNewsletter(email: string): {
  ok: boolean;
  email: string;
} {
  const clean = email.trim().toLowerCase();
  if (!clean || !clean.includes('@')) {
    throw new Error('Please enter a valid email address');
  }
  const list = readLocalJson<string[]>(STATIC_NEWSLETTER_KEY, []);
  if (!list.includes(clean)) {
    writeLocalJson(STATIC_NEWSLETTER_KEY, [...list, clean]);
  }
  return { ok: true, email: clean };
}
