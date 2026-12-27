import { PropertyCategory } from '../types';

/**
 * Prefixes root-relative public asset paths (e.g. `/images/hero.jpg`)
 * with Vite's configured `BASE_URL` (e.g. `/house-book/` on GitHub Pages)
 * while remaining idempotent if already prefixed.
 */
export function resolvePublicPath(path: string): string {
  if (!path || typeof path !== 'string') return path;
  const trimmed = path.trim();
  if (!trimmed.startsWith('/')) return trimmed;

  const rawBase = import.meta.env.BASE_URL || '/';
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  if (base === '/') return trimmed;

  if (trimmed.startsWith(base)) {
    return trimmed;
  }
  return `${base}${trimmed.slice(1)}`;
}

export const LOCAL_CATEGORY_FALLBACKS: Record<PropertyCategory, string> = {
  'Luxury Villas': resolvePublicPath('/images/fallbacks/villa.jpg'),
  'Modern Apartments': resolvePublicPath('/images/fallbacks/apartment.jpg'),
  'Independent Houses': resolvePublicPath('/images/fallbacks/house.jpg'),
  Penthouses: resolvePublicPath('/images/fallbacks/penthouse.jpg'),
  'Commercial Spaces': resolvePublicPath('/images/fallbacks/commercial.jpg'),
  'Studio Apartments': resolvePublicPath('/images/fallbacks/studio.jpg'),
};

export const LOCAL_DEFAULT_FALLBACK = resolvePublicPath('/images/fallbacks/house.jpg');
export const LOCAL_PORTRAIT_FALLBACK = resolvePublicPath('/images/fallbacks/portrait.jpg');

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
 * Ensures HTTPS, resolves local public assets against Vite `BASE_URL`, and ensures
 * Unsplash URLs request modern WebP/AVIF formats (`auto=format&fit=crop`).
 */
export function normalizeImageUrl(
  rawUrl: string | undefined | null,
  fallback = LOCAL_DEFAULT_FALLBACK
): string {
  const safeFallback = resolvePublicPath(fallback);
  if (!rawUrl || typeof rawUrl !== 'string') return safeFallback;
  const trimmed = rawUrl.trim();
  if (!trimmed) return safeFallback;

  // Local public asset path
  if (trimmed.startsWith('/')) return resolvePublicPath(trimmed);

  // Upgrade http -> https for external URLs
  let normalized = trimmed.startsWith('http://')
    ? `https://${trimmed.slice('http://'.length)}`
    : trimmed;

  if (!normalized.startsWith('https://')) {
    return safeFallback;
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
      return safeFallback;
    }
  }

  return normalized;
}
