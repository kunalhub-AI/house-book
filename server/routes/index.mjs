import { ApiRouter } from '../utils/router.mjs';
import {
  attachOptionalAuth,
  requireAuth,
  requireRole,
} from '../middleware/auth.mjs';
import {
  getHealth,
  getLocations,
  getStats,
  streamRealtime,
} from '../controllers/healthController.mjs';
import {
  createProperty,
  deleteProperty,
  getFeatured,
  getPropertyDetail,
  listProperties,
  syncProperties,
  updateProperty,
} from '../controllers/propertyController.mjs';
import {
  login,
  logout,
  me,
  register,
} from '../controllers/authController.mjs';
import {
  getInquiries,
  submitInquiry,
  subscribe,
} from '../controllers/inquiryController.mjs';

export function buildApiRouter() {
  const router = new ApiRouter();

  // Health, stats, locations & real-time SSE stream
  router.get('/api/health', getHealth);
  router.get('/api/stats', getStats);
  router.get('/api/locations', getLocations);
  router.get('/api/stream', streamRealtime);

  // Authentication & Session endpoints
  router.post('/api/auth/register', register);
  router.post('/api/auth/login', login);
  router.get('/api/auth/me', requireAuth, me);
  router.post('/api/auth/logout', requireAuth, logout);

  // Properties CRUD, search, featured & provider sync
  router.get('/api/properties', listProperties);
  router.get('/api/properties/featured', getFeatured);
  router.get('/api/properties/:id', getPropertyDetail);
  router.post('/api/properties', attachOptionalAuth, createProperty);
  router.patch('/api/properties/:id', requireRole('admin', 'agent'), updateProperty);
  router.delete('/api/properties/:id', requireRole('admin', 'agent'), deleteProperty);
  router.post('/api/sync', attachOptionalAuth, syncProperties);

  // Inquiries, visit scheduling & newsletter persistence
  router.post('/api/inquiries', attachOptionalAuth, submitInquiry);
  router.get('/api/inquiries', requireAuth, getInquiries);
  router.post('/api/newsletter', subscribe);

  return router;
}
