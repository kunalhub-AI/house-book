import { checkDbHealth } from '../db/sqlite.mjs';
import { getSupabaseStatus } from '../db/supabase.mjs';
import {
  getDatabaseLocations,
  getDatabaseStats,
} from '../services/propertyService.mjs';
import { getProviderConfig } from '../services/providerService.mjs';
import {
  getActiveSseClientCount,
  registerSseClient,
} from '../utils/realtime.mjs';

export function getHealth(_req, res) {
  const db = checkDbHealth();
  const provider = getProviderConfig();
  const stats = getDatabaseStats(provider);
  const supabase = getSupabaseStatus();

  res.json(db.healthy ? 200 : 503, {
    status: db.healthy ? 'ok' : 'degraded',
    uptimeSeconds: Math.round(process.uptime()),
    database: db,
    supabase,
    realtimeClients: getActiveSseClientCount(),
    stats,
  });
}

export function getStats(_req, res) {
  const stats = getDatabaseStats(getProviderConfig());
  res.json(200, stats);
}

export function getLocations(_req, res) {
  res.json(200, { locations: getDatabaseLocations() });
}

export function streamRealtime(req, res) {
  const stats = getDatabaseStats(getProviderConfig());
  registerSseClient(req, res, { stats });
}
