import http from 'node:http';
import { env } from './config/env.mjs';
import { createAppMiddleware } from './app.mjs';
import { checkpointAndCloseDb } from './db/sqlite.mjs';
import { getSupabaseStatus } from './db/supabase.mjs';
import { getDatabaseStats } from './services/propertyService.mjs';
import { getProviderConfig, syncExternalProvider } from './services/providerService.mjs';
import { closeAllSseClients } from './utils/realtime.mjs';

const apiMiddleware = createAppMiddleware();

const server = http.createServer((req, res) => {
  apiMiddleware(req, res);
});

let syncTimer = null;

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.error(
      `[ESTATELY API] Port ${env.port} is already in use. Set API_PORT in .env or stop the existing process.`
    );
    process.exit(1);
  }
  console.error('[ESTATELY API] Fatal server error:', err);
  process.exit(1);
});

server.listen(env.port, env.host, () => {
  const provider = getProviderConfig();
  const stats = getDatabaseStats(provider);
  const supabase = getSupabaseStatus();
  console.log(
    `[ESTATELY API] Running at http://localhost:${env.port} | DB: ${stats.totalListings} listings (${stats.newPropertiesCount} new) | Supabase: ${supabase.mode} | Provider: ${provider.name}`
  );

  // Start periodic sync automatically when an external live property API is configured
  if (provider.configured) {
    syncExternalProvider().catch((e) =>
      console.error('[ESTATELY API] Initial provider sync error:', e)
    );
    syncTimer = setInterval(() => {
      syncExternalProvider().catch((e) =>
        console.error('[ESTATELY API] Scheduled provider sync error:', e)
      );
    }, env.syncIntervalMs);
  }
});

function gracefulShutdown(signal) {
  console.log(`\n[ESTATELY API] Received ${signal}. Shutting down gracefully...`);
  if (syncTimer) clearInterval(syncTimer);
  closeAllSseClients();
  server.close(() => {
    checkpointAndCloseDb();
    process.exit(0);
  });
  setTimeout(() => {
    checkpointAndCloseDb();
    process.exit(0);
  }, 5000).unref();
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
