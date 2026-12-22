import { PropertyCategory } from '../types';

export const LOCAL_CATEGORY_FALLBACKS: Record<PropertyCategory, string> = {
  'Luxury Villas': '/images/fallbacks/villa.jpg',
  'Modern Apartments': '/images/fallbacks/apartment.jpg',
  'Independent Houses': '/images/fallbacks/house.jpg',
  Penthouses: '/images/fallbacks/penthouse.jpg',
  'Commercial Spaces': '/images/fallbacks/commercial.jpg',
  'Studio Apartments': '/images/fallbacks/studio.jpg',
};

export const LOCAL_DEFAULT_FALLBACK = '/images/fallbacks/house.jpg';
export const LOCAL_PORTRAIT_FALLBACK = '/images/fallbacks/portrait.jpg';

export function getCategoryFallbackImage(category?: string): string {
  if (!category) return LOCAL_DEFAULT_FALLBACK;
  if (category in LOCAL_CATEGORY_FALLBACKS) {
    return LOCAL_CATEGORY_FALLBACKS[category as PropertyCategory];
  }
  const lower = category.toLowerCase();
  if (lower.includes('villa')) return LOCAL_CATEGORY_FALLBACKS['Luxury Villas'];
  if (lower.includes('penthouse')) return LOCAL_CATEGORY_FALLBACKS.Penthouses;
  if (lower.includes('commercial') || lower.includes('office')) {
    return LOCAL_CATEGORY_FALLBACKS['Commercial Spaces'];
  }
  if (lower.includes('studio')) return LOCAL_CATEGORY_FALLBACKS['Studio Apartments'];
  if (lower.includes('apartment') || lower.includes('flat')) {
    return LOCAL_CATEGORY_FALLBACKS['Modern Apartments'];
  }
  return LOCAL_DEFAULT_FALLBACK;
}

/**
 * Ensures HTTPS, preserves local relative assets, and ensures Unsplash URLs
 * request modern WebP/AVIF formats (`auto=format&fit=crop`).
 */
export function normalizeImageUrl(
  rawUrl: string | undefined | null,
  fallback = LOCAL_DEFAULT_FALLBACK
): string {
  if (!rawUrl || typeof rawUrl !== 'string') return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed) return fallback;

  // Local public asset path
  if (trimmed.startsWith('/')) return trimmed;

  // Upgrade http -> https for external URLs
  let normalized = trimmed.startsWith('http://')
    ? `https://${trimmed.slice('http://'.length)}`
    : trimmed;

  if (!normalized.startsWith('https://')) {
    return fallback;
  }

  // Ensure Unsplash serves modern AVIF/WebP automatically
  if (normalized.includes('images.unsplash.com/')) {
    try {
      const parsed = new URL(normalized);
      if (!parsed.searchParams.has('auto')) {
        parsed.searchParams.set('auto', 'format');
      }
      if (!parsed.searchParams.has('fit')) {
        parsed.searchParams.set('fit', 'crop');
      }
      if (!parsed.searchParams.has('q')) {
        parsed.searchParams.set('q', '82');
      }
      normalized = parsed.toString();
    } catch {
      return fallback;
    }
  }

  return normalized;
}
