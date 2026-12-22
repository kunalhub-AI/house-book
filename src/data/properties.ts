import { DatabaseStats, Property } from '../types';
import { indianCities } from './indianCities';

export const HERO_IMAGE = '/images/hero.jpg';

export const CTA_IMAGE = '/images/cta.jpg';

export const FALLBACK_ARCHITECTURAL_IMAGE = '/images/fallbacks/house.jpg';

export interface CarouselFrame {
  id: string;
  propertyId: string;
  frameLabel: string;
  categoryLabel: string;
  title: string;
  location: string;
  priceFormatted: string;
  summary: string;
  image: string;
  photoSource: 'unsplash_demo' | 'live_api';
}

/**
 * 5-Frame Featured Property Architectural Carousel:
 * Frame 1: Luxury Modern Villa
 * Frame 2: Premium Modern Apartment
 * Frame 3: Beautiful Independent House
 * Frame 4: Luxury Penthouse
 * Frame 5: Modern Commercial Property
 */
export const FEATURED_CAROUSEL_FRAMES: CarouselFrame[] = [
  {
    id: 'frame-1-villa',
    propertyId: 'aurelia-pavilion',
    frameLabel: '01 · Luxury Modern Villa',
    categoryLabel: 'Luxury Modern Villa',
    title: 'The Aurelia Pavilion',
    location: 'Beverly Hills, CA',
    priceFormatted: '$8,950,000',
    summary:
      'Cantilevered Roman travertine planes, floor-to-ceiling Vitrocsa glazing, and a 72-foot infinity pool above sunlit canyon horizons.',
    image: '/images/properties/aurelia-pavilion.jpg',
    photoSource: 'unsplash_demo',
  },
  {
    id: 'frame-2-apartment',
    propertyId: 'koregaon-park-garden-apartment',
    frameLabel: '02 · Premium Modern Apartment',
    categoryLabel: 'Premium Modern Apartment',
    title: 'Koregaon Park Canopy Residence',
    location: 'Pune, Maharashtra',
    priceFormatted: '₹5.85 Cr',
    summary:
      'Three-side open architectural residence wrapped by mature rain-tree canopies, deep stone verandas, and bespoke oak interiors.',
    image: '/images/properties/koregaon-park-garden-apartment.jpg',
    photoSource: 'unsplash_demo',
  },
  {
    id: 'frame-3-house',
    propertyId: 'lutyens-garden-bungalow',
    frameLabel: '03 · Beautiful Independent House',
    categoryLabel: 'Beautiful Independent House',
    title: 'Vasant Vihar Limestone Residence',
    location: 'New Delhi, Delhi',
    priceFormatted: '₹34.00 Cr',
    summary:
      'Freehold architectural residence clad in hand-dressed Dholpur stone with shaded garden verandas and museum-grade natural light.',
    image: '/images/properties/lutyens-garden-bungalow.jpg',
    photoSource: 'unsplash_demo',
  },
  {
    id: 'frame-4-penthouse',
    propertyId: 'malabar-horizon-penthouse',
    frameLabel: '04 · Luxury Penthouse',
    categoryLabel: 'Luxury Penthouse',
    title: 'Malabar Seafront Sky Penthouse',
    location: 'Mumbai, Maharashtra',
    priceFormatted: '₹42.50 Cr',
    summary:
      'Full-floor Arabian Sea sky sanctuary offering 270-degree coastal views, private elevator arrival, and landscaped travertine decks.',
    image: '/images/properties/malabar-horizon-penthouse.jpg',
    photoSource: 'unsplash_demo',
  },
  {
    id: 'frame-5-commercial',
    propertyId: 'bkc-one-architectural-tower',
    frameLabel: '05 · Modern Commercial Property',
    categoryLabel: 'Modern Commercial Property',
    title: 'BKC One Glass Commercial Floor',
    location: 'Mumbai, Maharashtra',
    priceFormatted: '₹18.50 L / mo',
    summary:
      'LEED Platinum column-free Grade-A headquarters floorplate featuring acoustic glass boardrooms and panoramic daylight glazing.',
    image: '/images/properties/bkc-one-architectural-tower.jpg',
    photoSource: 'unsplash_demo',
  },
];

export const EMPTY_STATS: DatabaseStats = {
  totalListings: 0,
  newPropertiesCount: 0,
  newWindowDays: 14,
  liveApiListings: 0,
  liveDbListings: 0,
  demoListings: 0,
  targetInventory: 20500,
  providerConfigured: false,
  providerName: 'Connecting to database...',
  lastSyncedAt: null,
  categoryCounts: {
    'Luxury Villas': 0,
    'Modern Apartments': 0,
    'Independent Houses': 0,
    Penthouses: 0,
    'Commercial Spaces': 0,
    'Studio Apartments': 0,
  },
  availableLocationsCount: indianCities.length,
};

export const FALLBACK_PROPERTY_OF_THE_WEEK: Property = {
  id: 'villa-veranda-santa-barbara',
  slug: 'villa-veranda-santa-barbara',
  title: 'Villa Veranda Estate',
  subtitle: 'Architectural coastal compound capturing California light in pure geometry',
  location: 'Santa Barbara, CA',
  city: 'Santa Barbara',
  state: 'California',
  neighborhood: 'Hope Ranch',
  address: '4390 Marina Drive, Santa Barbara, CA 93110',
  price: 12800000,
  currency: 'USD',
  priceFormatted: '$12,800,000',
  listingStatus: 'buy',
  category: 'Luxury Villas',
  availability: 'Available',
  bedrooms: 6,
  bathrooms: 7,
  areaSqFt: 8240,
  lotSizeSqFt: 65340,
  yearBuilt: 2025,
  parkingSpaces: 5,
  featured: false,
  isPropertyOfTheWeek: true,
  badge: 'Property of the Week',
  image: '/images/properties/villa-veranda-santa-barbara.jpg',
  gallery: [
    '/images/properties/villa-veranda-santa-barbara.jpg',
    '/images/interiors/interior-04.jpg',
    '/images/interiors/interior-01.jpg',
    '/images/interiors/interior-06.jpg',
    '/images/interiors/interior-07.jpg',
  ],
  description:
    'Designed as a horizontal pavilion hovering effortlessly above manicured emerald lawns, Villa Veranda Estate celebrates spatial clarity and restorative quiet.',
  architecturalHighlights: [],
  amenities: [],
  features: [],
  neighborhoodHighlights: {
    walkScore: 58,
    transitScore: 35,
    summary: '',
    nearby: [],
  },
  agentId: 'agent-eleanor',
  listedDate: new Date().toISOString().slice(0, 10),
  createdAt: new Date().toISOString(),
  isNew: true,
  dataSource: 'demo',
  photoSource: 'unsplash_demo',
  providerName: 'ESTATELY Architectural Showcase',
};

export const uniqueLocations = indianCities;
