import crypto from 'node:crypto';
import { getDb } from '../db/sqlite.mjs';
import { mirrorInquiryToSupabase } from '../db/supabase.mjs';
import { badRequest } from '../middleware/errorHandler.mjs';

export async function createInquiry(input, user = null) {
  const fullName = String(input.fullName || '').trim();
  const email = String(input.email || '').trim().toLowerCase();
  const message = String(input.message || '').trim();

  if (!fullName) throw badRequest('Full name is required');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw badRequest('A valid email address is required');
  }
  if (!message) throw badRequest('Message cannot be empty');

  const inquiryType = ['contact', 'property_inquiry', 'visit_request'].includes(input.inquiryType)
    ? input.inquiryType
    : input.preferredDate
    ? 'visit_request'
    : input.propertyId
    ? 'property_inquiry'
    : 'contact';

  const id = `inq-${crypto.randomUUID().slice(0, 12)}`;
  const now = new Date().toISOString();
  const status = inquiryType === 'visit_request' ? 'scheduled' : 'received';

  const db = getDb();
  const propertyId = input.propertyId ? String(input.propertyId) : null;

  // Validate propertyId if provided so FK constraint never throws raw SQL error
  let verifiedPropertyId = null;
  if (propertyId) {
    const exists = db.prepare('SELECT id FROM properties WHERE id = ? LIMIT 1').get(propertyId);
    if (exists) verifiedPropertyId = exists.id;
  }

  db.prepare(`
    INSERT INTO inquiries (
      id, property_id, user_id, inquiry_type, full_name, email, phone,
      office, preferred_date, preferred_time, message, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    verifiedPropertyId,
    user?.sub || null,
    inquiryType,
    fullName,
    email,
    String(input.phone || '').trim(),
    String(input.office || '').trim(),
    String(input.preferredDate || '').trim(),
    String(input.preferredTime || '').trim(),
    message,
    status,
    now
  );

  const created = {
    id,
    propertyId: verifiedPropertyId,
    userId: user?.sub || null,
    inquiryType,
    fullName,
    email,
    phone: String(input.phone || '').trim(),
    office: String(input.office || '').trim(),
    preferredDate: String(input.preferredDate || '').trim(),
    preferredTime: String(input.preferredTime || '').trim(),
    message,
    status,
    createdAt: now,
  };

  mirrorInquiryToSupabase(created).catch(() => {});
  return created;
}

export function listInquiries(user) {
  const db = getDb();
  const isAdmin = user?.role === 'admin' || user?.role === 'agent';
  const rows = isAdmin
    ? db.prepare('SELECT * FROM inquiries ORDER BY created_at DESC LIMIT 100').all()
    : db
        .prepare('SELECT * FROM inquiries WHERE user_id = ? OR LOWER(email) = ? ORDER BY created_at DESC LIMIT 50')
        .all(user.sub, String(user.email || '').toLowerCase());

  return rows.map((r) => ({
    id: r.id,
    propertyId: r.property_id,
    userId: r.user_id,
    inquiryType: r.inquiry_type,
    fullName: r.full_name,
    email: r.email,
    phone: r.phone,
    office: r.office,
    preferredDate: r.preferred_date,
    preferredTime: r.preferred_time,
    message: r.message,
    status: r.status,
    createdAt: r.created_at,
  }));
}

export function subscribeNewsletter(email) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw badRequest('Please enter a valid email address');
  }
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT OR IGNORE INTO newsletter_subscribers (email, subscribed_at)
    VALUES (?, ?)
  `).run(cleanEmail, now);

  return { email: cleanEmail, subscribedAt: now };
}
