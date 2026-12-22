import { env } from '../config/env.mjs';

/**
 * Supabase Postgres / PostgREST integration adapter.
 * Activates automatically when SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY (or SUPABASE_SERVICE_ROLE_KEY)
 * are configured in .env. Never leaks server-side secret keys to client responses.
 */

export function getSupabaseStatus() {
  const configured = Boolean(env.supabase.url && (env.supabase.serviceRoleKey || env.supabase.publishableKey));
  return {
    configured,
    urlConfigured: Boolean(env.supabase.url),
    mode: configured
      ? env.supabase.serviceRoleKey
        ? 'server-privileged'
        : 'publishable-rls'
      : 'not-configured',
  };
}

function getSupabaseHeaders(preferServerKey = false) {
  const apiKey =
    (preferServerKey && env.supabase.serviceRoleKey) || env.supabase.publishableKey;
  return {
    apikey: apiKey,
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
}

export async function pingSupabase() {
  const status = getSupabaseStatus();
  if (!status.configured) {
    return { connected: false, configured: false };
  }
  try {
    const baseUrl = env.supabase.url.replace(/\/+$/, '');
    const res = await fetch(`${baseUrl}/rest/v1/properties?select=id&limit=1`, {
      headers: getSupabaseHeaders(false),
    });
    return { connected: res.ok, configured: true, httpStatus: res.status };
  } catch (err) {
    return {
      connected: false,
      configured: true,
      error: err instanceof Error ? err.message : 'Supabase unreachable',
    };
  }
}

export async function mirrorPropertyToSupabase(property) {
  const status = getSupabaseStatus();
  if (!status.configured || !env.supabase.serviceRoleKey) {
    return { mirrored: false };
  }
  try {
    const baseUrl = env.supabase.url.replace(/\/+$/, '');
    const res = await fetch(`${baseUrl}/rest/v1/properties?on_conflict=external_key`, {
      method: 'POST',
      headers: {
        ...getSupabaseHeaders(true),
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        id: property.id,
        slug: property.slug,
        external_key: property.externalKey || `${property.dataSource}:${property.id}`,
        title: property.title,
        subtitle: property.subtitle,
        location: property.location,
        city: property.city,
        state: property.state || '',
        neighborhood: property.neighborhood,
        address: property.address,
        price: property.price,
        currency: property.currency || 'USD',
        price_formatted: property.priceFormatted,
        listing_status: property.listingStatus,
        category: property.category,
        availability: property.availability,
        bedrooms: property.bedrooms,
        bathrooms: property.bathrooms,
        area_sqft: property.areaSqFt,
        lot_size_sqft: property.lotSizeSqFt ?? null,
        year_built: property.yearBuilt,
        parking_spaces: property.parkingSpaces,
        featured: Boolean(property.featured),
        is_property_of_the_week: Boolean(property.isPropertyOfTheWeek),
        badge: property.badge ?? null,
        image: property.image,
        gallery: property.gallery,
        description: property.description,
        highlights: property.architecturalHighlights || [],
        amenities: property.amenities || [],
        features: property.features || [],
        neighborhood_highlights: property.neighborhoodHighlights || {},
        agent_id: property.agentId || 'agent-eleanor',
        data_source: property.dataSource || 'live_db',
        photo_source: property.photoSource || 'unsplash_demo',
        provider_name: property.providerName || 'ESTATELY Live Database',
        created_at: property.createdAt,
        updated_at: new Date().toISOString(),
      }),
    });
    return { mirrored: res.ok, httpStatus: res.status };
  } catch (err) {
    return {
      mirrored: false,
      error: err instanceof Error ? err.message : 'Supabase mirror failed',
    };
  }
}

export async function mirrorInquiryToSupabase(inquiry) {
  const status = getSupabaseStatus();
  if (!status.configured) return { mirrored: false };

  try {
    const baseUrl = env.supabase.url.replace(/\/+$/, '');
    const res = await fetch(`${baseUrl}/rest/v1/inquiries`, {
      method: 'POST',
      headers: getSupabaseHeaders(Boolean(env.supabase.serviceRoleKey)),
      body: JSON.stringify({
        property_id: inquiry.propertyId || null,
        inquiry_type: inquiry.inquiryType,
        full_name: inquiry.fullName,
        email: inquiry.email,
        phone: inquiry.phone || '',
        office: inquiry.office || '',
        preferred_date: inquiry.preferredDate || '',
        preferred_time: inquiry.preferredTime || '',
        message: inquiry.message,
        status: inquiry.status || 'received',
        created_at: inquiry.createdAt,
      }),
    });
    return { mirrored: res.ok, httpStatus: res.status };
  } catch {
    return { mirrored: false };
  }
}
