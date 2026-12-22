export type PropertyCategory =
  | 'Luxury Villas'
  | 'Modern Apartments'
  | 'Independent Houses'
  | 'Penthouses'
  | 'Commercial Spaces'
  | 'Studio Apartments';

export type ListingStatus = 'buy' | 'rent' | 'commercial';

export type PropertyDataSource = 'demo' | 'live_db' | 'live_api';

export type PropertyPhotoSource = 'unsplash_demo' | 'live_api';

export interface Property {
  id: string;
  slug: string;
  externalKey?: string;
  title: string;
  subtitle: string;
  location: string;
  city: string;
  state?: string;
  neighborhood: string;
  address: string;
  price: number;
  currency?: 'USD' | 'INR';
  priceFormatted: string;
  listingStatus: ListingStatus;
  category: PropertyCategory;
  availability: string;
  bedrooms: number;
  bathrooms: number;
  areaSqFt: number;
  lotSizeSqFt?: number;
  yearBuilt: number;
  parkingSpaces: number;
  featured: boolean;
  isPropertyOfTheWeek?: boolean;
  badge?: string;
  image: string;
  gallery: string[];
  description: string;
  architecturalHighlights: string[];
  amenities: string[];
  features: { label: string; value: string }[];
  neighborhoodHighlights: {
    walkScore: number;
    transitScore: number;
    summary: string;
    nearby: { place: string; distance: string; category: string }[];
  };
  agentId: string;
  listedDate: string;
  createdAt: string;
  isNew?: boolean;
  dataSource: PropertyDataSource;
  photoSource: PropertyPhotoSource;
  providerName?: string;
}

export interface Agent {
  id: string;
  name: string;
  designation: string;
  experience: string;
  yearsExperience: number;
  phone: string;
  email: string;
  office: string;
  image: string;
  bio: string;
  specialties: string[];
  languages: string[];
  salesVolume: string;
  closedDeals: number;
}

export interface Testimonial {
  id: string;
  clientName: string;
  clientRole: string;
  propertyPurchased: string;
  location: string;
  rating: number;
  quote: string;
  image: string;
}

export interface CategoryItem {
  id: string;
  title: PropertyCategory;
  subtitle: string;
  image: string;
}

export interface PropertyFilters {
  search: string;
  location: string;
  listingStatus: 'all' | ListingStatus;
  category: 'all' | PropertyCategory;
  minPrice: string;
  maxPrice: string;
  bedrooms: string;
  bathrooms: string;
  minArea: string;
  maxArea: string;
}

export type SortOption =
  | 'featured'
  | 'newest'
  | 'price-asc'
  | 'price-desc'
  | 'area-desc';

export interface DatabaseStats {
  totalListings: number;
  newPropertiesCount: number;
  newWindowDays: number;
  liveApiListings: number;
  liveDbListings: number;
  demoListings: number;
  targetInventory: number;
  providerConfigured: boolean;
  providerName: string;
  lastSyncedAt: string | null;
  categoryCounts: Record<PropertyCategory, number>;
  availableLocationsCount: number;
}

export interface PaginatedPropertiesResponse {
  items: Property[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  stats: DatabaseStats;
}
