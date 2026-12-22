import {
  createDirectListing,
  deletePropertyById,
  getDatabaseStats,
  getFeaturedBundle,
  getPropertyById,
  getSimilarProperties,
  queryProperties,
  updatePropertyById,
} from '../services/propertyService.mjs';
import {
  getProviderConfig,
  syncExternalProvider,
} from '../services/providerService.mjs';
import { notFound } from '../middleware/errorHandler.mjs';

export function listProperties(req, res) {
  const q = req.query || {};
  const result = queryProperties({
    search: q.q || q.search || '',
    location: q.location || '',
    status: q.status || 'all',
    category: q.category || 'all',
    minPrice: q.minPrice || '',
    maxPrice: q.maxPrice || '',
    bedrooms: q.bedrooms || '',
    bathrooms: q.bathrooms || '',
    minArea: q.minArea || '',
    maxArea: q.maxArea || '',
    sort: q.sort || 'featured',
    onlyNew: q.onlyNew || '',
    page: q.page || 1,
    pageSize: q.pageSize || 12,
  });

  const stats = getDatabaseStats(getProviderConfig());
  res.json(200, { ...result, stats });
}

export function getFeatured(_req, res) {
  const bundle = getFeaturedBundle();
  const stats = getDatabaseStats(getProviderConfig());
  res.json(200, { ...bundle, stats });
}

export function getPropertyDetail(req, res) {
  const property = getPropertyById(req.params.id);
  if (!property) {
    throw notFound(`Property "${req.params.id}" not found`);
  }
  const similar = getSimilarProperties(property, 3);
  res.json(200, { property, similar });
}

export async function createProperty(req, res) {
  const result = await createDirectListing(req.body, getProviderConfig());
  res.json(201, result);
}

export function updateProperty(req, res) {
  const result = updatePropertyById(req.params.id, req.body, getProviderConfig());
  res.json(200, result);
}

export function deleteProperty(req, res) {
  const result = deletePropertyById(req.params.id, getProviderConfig());
  res.json(200, result);
}

export async function syncProperties(_req, res) {
  const result = await syncExternalProvider();
  res.json(200, result);
}
