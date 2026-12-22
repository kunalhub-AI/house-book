import { env } from '../config/env.mjs';

export function applySecurityAndCorsHeaders(req, res) {
  const origin = env.corsOrigin === '*' ? req.headers.origin || '*' : env.corsOrigin;
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Request-Id');
  res.setHeader('Access-Control-Max-Age', '86400');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
}

export function handlePreflight(req, res) {
  if (req.method !== 'OPTIONS') return false;
  applySecurityAndCorsHeaders(req, res);
  res.writeHead(204);
  res.end();
  return true;
}
