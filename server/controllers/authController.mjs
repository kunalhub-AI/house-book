import {
  getUserById,
  loginUser,
  registerUser,
} from '../services/authService.mjs';
import { unauthorized } from '../middleware/errorHandler.mjs';

export function register(req, res) {
  const result = registerUser(req.body || {});
  res.json(201, result);
}

export function login(req, res) {
  const result = loginUser(req.body || {});
  res.json(200, result);
}

export function me(req, res) {
  const user = req.user?.sub ? getUserById(req.user.sub) : null;
  if (!user) throw unauthorized('Session is no longer valid');
  res.json(200, { user });
}

export function logout(_req, res) {
  res.json(200, { ok: true, message: 'Signed out cleanly' });
}
