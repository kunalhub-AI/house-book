import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PROJECT_ROOT = path.resolve(__dirname, '../..');

function loadEnvFile() {
  const envPath = path.join(PROJECT_ROOT, '.env');
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvFile();

// Stable per-installation fallback secret in dev so tokens stay valid across restarts when JWT_SECRET is omitted
const DEV_FALLBACK_SECRET = crypto
  .createHash('sha256')
  .update(`estately-local-dev-secret:${PROJECT_ROOT}`)
  .digest('hex');

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.API_PORT || process.env.PORT || 4000),
  host: process.env.API_HOST || '0.0.0.0',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  jwtSecret: process.env.JWT_SECRET || DEV_FALLBACK_SECRET,
  jwtExpiresInSeconds: Number(process.env.JWT_EXPIRES_IN_SECONDS || 60 * 60 * 24 * 7), // 7 days
  dataDir: path.resolve(PROJECT_ROOT, process.env.DATA_DIR || 'data'),
  dbPath: path.resolve(
    PROJECT_ROOT,
    process.env.DATABASE_PATH || path.join(process.env.DATA_DIR || 'data', 'estately.sqlite')
  ),
  newWindowDays: Number(process.env.NEW_WINDOW_DAYS || 14),
  targetInventory: Number(process.env.TARGET_INVENTORY || 20500),
  syncIntervalMs: Number(process.env.SYNC_INTERVAL_MS || 5 * 60 * 1000),
  syncBatchLimit: Math.min(500, Math.max(10, Number(process.env.SYNC_BATCH_LIMIT || 250))),
  supabase: {
    url: process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '',
    publishableKey:
      process.env.SUPABASE_PUBLISHABLE_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
      process.env.VITE_SUPABASE_ANON_KEY ||
      '',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  },
  providers: {
    rentcastApiKey: process.env.RENTCAST_API_KEY || '',
    rapidApiKey: process.env.RAPIDAPI_KEY || '',
    rapidApiHost: process.env.RAPIDAPI_HOST || '',
    rapidApiUrl: process.env.RAPIDAPI_URL || '',
    rapidApiName: process.env.RAPIDAPI_PROVIDER_NAME || 'RapidAPI Real Estate Provider',
    customApiUrl: process.env.REAL_ESTATE_API_URL || '',
    customApiKey: process.env.REAL_ESTATE_API_KEY || '',
    customApiName: process.env.REAL_ESTATE_PROVIDER_NAME || 'Verified Property Feed API',
  },
};
