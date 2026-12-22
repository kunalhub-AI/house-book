import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { env } from '../config/env.mjs';
import { seedDemoProperties } from './seedData.mjs';
import { hashPassword } from '../utils/password.mjs';

let dbInstance = null;

export function getDb() {
  if (dbInstance) return dbInstance;

  fs.mkdirSync(env.dataDir, { recursive: true });
  const db = new DatabaseSync(env.dbPath);

  // Concurrency, durability & referential integrity safeguards
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA busy_timeout = 5000;');
  db.exec('PRAGMA synchronous = NORMAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS properties (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      external_key TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      location TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT DEFAULT '',
      neighborhood TEXT NOT NULL,
      address TEXT NOT NULL,
      price REAL NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD',
      price_formatted TEXT NOT NULL,
      listing_status TEXT NOT NULL CHECK(listing_status IN ('buy', 'rent', 'commercial')),
      category TEXT NOT NULL,
      availability TEXT NOT NULL DEFAULT 'Available',
      bedrooms INTEGER NOT NULL DEFAULT 0,
      bathrooms INTEGER NOT NULL DEFAULT 1,
      area_sqft INTEGER NOT NULL DEFAULT 1000,
      lot_size_sqft INTEGER,
      year_built INTEGER NOT NULL DEFAULT 2024,
      parking_spaces INTEGER NOT NULL DEFAULT 1,
      featured INTEGER NOT NULL DEFAULT 0,
      is_property_of_the_week INTEGER NOT NULL DEFAULT 0,
      badge TEXT,
      image TEXT NOT NULL,
      gallery_json TEXT NOT NULL,
      description TEXT NOT NULL,
      highlights_json TEXT NOT NULL,
      amenities_json TEXT NOT NULL,
      features_json TEXT NOT NULL,
      neighborhood_json TEXT NOT NULL,
      agent_id TEXT NOT NULL DEFAULT 'agent-eleanor',
      data_source TEXT NOT NULL DEFAULT 'demo' CHECK(data_source IN ('demo', 'live_db', 'live_api')),
      photo_source TEXT NOT NULL DEFAULT 'unsplash_demo' CHECK(photo_source IN ('unsplash_demo', 'live_api')),
      provider_name TEXT DEFAULT 'ESTATELY Database',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_properties_location ON properties(location);
    CREATE INDEX IF NOT EXISTS idx_properties_status ON properties(listing_status);
    CREATE INDEX IF NOT EXISTS idx_properties_category ON properties(category);
    CREATE INDEX IF NOT EXISTS idx_properties_price ON properties(price);
    CREATE INDEX IF NOT EXISTS idx_properties_created_at ON properties(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_properties_data_source ON properties(data_source);

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'client' CHECK(role IN ('client', 'agent', 'admin')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

    CREATE TABLE IF NOT EXISTS inquiries (
      id TEXT PRIMARY KEY,
      property_id TEXT,
      user_id TEXT,
      inquiry_type TEXT NOT NULL DEFAULT 'contact' CHECK(inquiry_type IN ('contact', 'property_inquiry', 'visit_request')),
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT DEFAULT '',
      office TEXT DEFAULT '',
      preferred_date TEXT DEFAULT '',
      preferred_time TEXT DEFAULT '',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'received' CHECK(status IN ('received', 'reviewed', 'scheduled', 'closed')),
      created_at TEXT NOT NULL,
      FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE SET NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_inquiries_property_id ON inquiries(property_id);
    CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON inquiries(created_at DESC);

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      subscribed_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sync_runs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      provider_name TEXT NOT NULL,
      status TEXT NOT NULL,
      fetched_count INTEGER NOT NULL DEFAULT 0,
      upserted_count INTEGER NOT NULL DEFAULT 0,
      error_message TEXT,
      synced_at TEXT NOT NULL
    );
  `);

  dbInstance = db;
  seedInitialData(db);
  return db;
}

function seedInitialData(db) {
  const propStmt = db.prepare(`
    INSERT OR IGNORE INTO properties (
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
  `);

  for (const p of seedDemoProperties) {
    const createdAt = p.createdAt || new Date().toISOString();
    propStmt.run(
      p.id,
      p.slug,
      p.externalKey,
      p.title,
      p.subtitle,
      p.location,
      p.city,
      p.state || '',
      p.neighborhood,
      p.address,
      p.price,
      p.currency || 'USD',
      p.priceFormatted,
      p.listingStatus,
      p.category,
      p.availability || 'Available',
      p.bedrooms,
      p.bathrooms,
      p.areaSqFt,
      p.lotSizeSqFt ?? null,
      p.yearBuilt,
      p.parkingSpaces,
      p.featured ? 1 : 0,
      p.isPropertyOfTheWeek ? 1 : 0,
      p.badge ?? null,
      p.image,
      JSON.stringify(p.gallery),
      p.description,
      JSON.stringify(p.architecturalHighlights),
      JSON.stringify(p.amenities),
      JSON.stringify(p.features),
      JSON.stringify(p.neighborhoodHighlights),
      p.agentId,
      p.dataSource || 'demo',
      p.photoSource || 'unsplash_demo',
      p.providerName || 'ESTATELY Architectural Showcase',
      createdAt,
      createdAt
    );
  }

  // Ensure a default advisor account exists for testing authenticated/admin endpoints
  const existingAdmin = db
    .prepare('SELECT id FROM users WHERE email = ? LIMIT 1')
    .get('advisory@estately.com');
  if (!existingAdmin) {
    const now = new Date().toISOString();
    db.prepare(`
      INSERT OR IGNORE INTO users (id, name, email, password_hash, role, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      'user-advisor-default',
      'Eleanor Vance',
      'advisory@estately.com',
      hashPassword('Estately2026!'),
      'admin',
      now,
      now
    );
  }
}

export function checkpointAndCloseDb() {
  if (!dbInstance) return;
  try {
    dbInstance.exec('PRAGMA wal_checkpoint(TRUNCATE);');
  } catch {
    // ignore checkpoint error if another process holds lock
  }
  try {
    dbInstance.close();
  } catch {
    // ignore close error
  }
  dbInstance = null;
}

export function checkDbHealth() {
  try {
    const db = getDb();
    const row = db.prepare('SELECT 1 AS ok').get();
    return { healthy: row?.ok === 1, engine: 'sqlite', path: env.dbPath };
  } catch (err) {
    return {
      healthy: false,
      engine: 'sqlite',
      error: err instanceof Error ? err.message : 'Database health check failed',
    };
  }
}
