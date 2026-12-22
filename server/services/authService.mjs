import crypto from 'node:crypto';
import { getDb } from '../db/sqlite.mjs';
import { hashPassword, verifyPassword } from '../utils/password.mjs';
import { signAccessToken } from '../middleware/auth.mjs';
import { badRequest, conflict, unauthorized } from '../middleware/errorHandler.mjs';

function sanitizeUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    createdAt: row.created_at,
  };
}

export function registerUser({ name, email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPassword = String(password || '');
  const cleanName =
    String(name || '').trim() ||
    cleanEmail
      .split('@')[0]
      .replace(/[._-]/g, ' ')
      .replace(/\b\w/g, (l) => l.toUpperCase());

  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw badRequest('Please enter a valid email address');
  }
  if (cleanPassword.length < 6) {
    throw badRequest('Password must be at least 6 characters');
  }

  const db = getDb();
  const existing = db.prepare('SELECT id FROM users WHERE email = ? LIMIT 1').get(cleanEmail);
  if (existing) {
    throw conflict('An account with this email already exists. Please sign in.');
  }

  const id = `usr-${crypto.randomUUID().slice(0, 12)}`;
  const now = new Date().toISOString();
  const passwordHash = hashPassword(cleanPassword);

  db.prepare(`
    INSERT INTO users (id, name, email, password_hash, role, created_at, updated_at)
    VALUES (?, ?, ?, ?, 'client', ?, ?)
  `).run(id, cleanName, cleanEmail, passwordHash, now, now);

  const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  const user = sanitizeUser(userRow);
  const token = signAccessToken({ sub: user.id, email: user.email, name: user.name, role: user.role });

  return { user, token };
}

export function loginUser({ email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPassword = String(password || '');

  if (!cleanEmail || !cleanPassword) {
    throw badRequest('Email and password are required');
  }

  const db = getDb();
  const userRow = db.prepare('SELECT * FROM users WHERE email = ? LIMIT 1').get(cleanEmail);
  if (!userRow || !verifyPassword(cleanPassword, userRow.password_hash)) {
    throw unauthorized('Invalid email or password');
  }

  const user = sanitizeUser(userRow);
  const token = signAccessToken({ sub: user.id, email: user.email, name: user.name, role: user.role });

  return { user, token };
}

export function getUserById(id) {
  const db = getDb();
  const row = db.prepare('SELECT * FROM users WHERE id = ? LIMIT 1').get(id);
  return row ? sanitizeUser(row) : null;
}
