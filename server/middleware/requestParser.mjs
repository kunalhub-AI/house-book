import crypto from 'node:crypto';
import { AppError, badRequest } from './errorHandler.mjs';

const MAX_BODY_BYTES = 1024 * 1024; // 1 MB JSON payload cap

export function attachRequestContext(req, res) {
  req.requestId =
    (typeof req.headers['x-request-id'] === 'string' && req.headers['x-request-id']) ||
    crypto.randomBytes(6).toString('hex');
  res.setHeader('X-Request-Id', req.requestId);

  const parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  req.pathname = parsedUrl.pathname.replace(/\/+$/, '') || '/';
  req.query = Object.fromEntries(parsedUrl.searchParams.entries());
  req.params = {};
  req.user = null;

  res.json = (statusCode, payload) => {
    if (res.writableEnded) return;
    res.writeHead(statusCode, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-cache',
    });
    res.end(JSON.stringify(payload));
  };
}

export function parseJsonBody(req) {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    req.body = {};
    return Promise.resolve({});
  }

  return new Promise((resolve, reject) => {
    let raw = '';
    let size = 0;

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new AppError('Request payload exceeds 1 MB limit', 413, 'PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      raw += chunk.toString('utf8');
    });

    req.on('end', () => {
      if (!raw.trim()) {
        req.body = {};
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(raw);
        if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
          reject(badRequest('Request body must be a valid JSON object'));
          return;
        }
        req.body = parsed;
        resolve(parsed);
      } catch {
        reject(badRequest('Malformed JSON in request body'));
      }
    });

    req.on('error', (err) => reject(err));
  });
}
