import { getDb } from './db/sqlite.mjs';
import { applySecurityAndCorsHeaders, handlePreflight } from './middleware/cors.mjs';
import { attachRequestContext, parseJsonBody } from './middleware/requestParser.mjs';
import { sendError } from './middleware/errorHandler.mjs';
import { buildApiRouter } from './routes/index.mjs';

/**
 * Creates a reusable Node HTTP / Connect-compatible middleware powering all `/api/*` routes.
 * Shared by both standalone `server/index.mjs` and the Vite dev/preview server plugin so there
 * is a single unified backend implementation with zero duplication.
 */
export function createAppMiddleware() {
  getDb();
  const router = buildApiRouter();

  return async function estatelyApiHandler(req, res, next) {
    const rawUrl = req.url || '/';
    if (!rawUrl.startsWith('/api')) {
      if (typeof next === 'function') return next();
      res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Not found', code: 'NOT_FOUND', status: 404 }));
      return;
    }

    if (handlePreflight(req, res)) return;

    applySecurityAndCorsHeaders(req, res);
    attachRequestContext(req, res);

    try {
      await parseJsonBody(req);
      await router.dispatch(req, res);
    } catch (err) {
      sendError(req, res, err);
    }
  };
}
