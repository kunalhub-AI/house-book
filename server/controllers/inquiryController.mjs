import {
  createInquiry,
  listInquiries,
  subscribeNewsletter,
} from '../services/inquiryService.mjs';

export async function submitInquiry(req, res) {
  const inquiry = await createInquiry(req.body || {}, req.user);
  res.json(201, { inquiry });
}

export function getInquiries(req, res) {
  const items = listInquiries(req.user);
  res.json(200, { items, total: items.length });
}

export function subscribe(req, res) {
  const result = subscribeNewsletter(req.body?.email);
  res.json(201, { ok: true, ...result });
}
