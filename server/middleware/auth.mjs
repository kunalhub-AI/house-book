import crypto from 'node:crypto';
import { env } from '../config/env.mjs';
import { forbidden, unauthorized } from './errorHandler.mjs';

function base64UrlEncode(input) {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
  return buf.toString('base64url');
}

function base64UrlDecode(str) {
  return Buffer.from(str, 'base64url').toString('utf8');
}

export function signAccessToken(payload) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const claims = base64UrlEncode(
    JSON.stringify({
      ...payload,
      iat: now,
      exp: now + env.jwtExpiresInSeconds,
    })
  );
  const signature = crypto
    .createHmac('sha256', env.jwtSecret)
    .update(`${header}.${claims}`)
    .digest('base64url');
  return `${header}.${claims}.${signature}`;
}

export function verifyAccessToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [header, claims, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', env.jwtSecret)
    .update(`${header}.${claims}`)
    .digest('base64url');

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(base64UrlDecode(claims));
    const now = Math.floor(Date.now() / 1000);
    if (typeof parsed.exp === 'number' && parsed.exp < now) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function extractBearerToken(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export function attachOptionalAuth(req) {
  const token = extractBearerToken(req);
  if (!token) {
    req.user = null;
    return;
  }
  req.user = verifyAccessToken(token);
}

export function requireAuth(req) {
  attachOptionalAuth(req);
  if (!req.user || !req.user.sub) {
    throw unauthorized('Valid Bearer token required');
  }
}

export function requireRole(...roles) {
  return (req) => {
    requireAuth(req);
    if (!roles.includes(req.user.role)) {
      throw forbidden(`Requires role: ${roles.join(' or ')}`);
    }
  };
}
