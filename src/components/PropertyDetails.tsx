import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  Calendar,
  Car,
  Heart,
  Share2,
  Check,
  ChevronLeft,
  ChevronRight,
  Expand,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  X,
  Phone,
  Mail,
  CheckCircle2,
  Compass,
  Clock,
  ArrowLeft,
} from 'lucide-react';
import { Property } from '../types';
import { agents } from '../data/agents';
import { useApp } from '../context/AppContext';
import { ArchitecturalImage } from './ArchitecturalImage';
import { PropertyGrid } from './PropertyGrid';
import { submitInquiryRequest } from '../services/propertyApi';
import {
  getCategoryFallbackImage,
  LOCAL_PORTRAIT_FALLBACK,
  normalizeImageUrl,
} from '../utils/imageHelpers';

interface PropertyDetailsProps {
  property: Property;
  similarProperties?: Property[];
}

export const PropertyDetails: React.FC<PropertyDetailsProps> = ({
  property,
  similarProperties = [],
}) => {
  const {
    isWishlisted,
    toggleWishlist,
    openAgentProfile,
    addToast,
  } = useApp();

  const saved = isWishlisted(property.id);
  const agent = agents.find((a) => a.id === property.agentId) || agents[0];

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [inlineZoomed, setInlineZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [lightboxZoom, setLightboxZoom] = useState(1);

  const categoryFallback = getCategoryFallbackImage(property.category);
  const gallery = React.useMemo(() => {
    const rawList = [property.image, ...(property.gallery || [])];
    const seen = new Set<string>();
    const cleaned: string[] = [];
    for (const item of rawList) {
      const url = normalizeImageUrl(item, '');
      if (url && !seen.has(url)) {
        seen.add(url);
        cleaned.push(url);
      }
    }
    return cleaned.length > 0 ? cleaned : [categoryFallback];
  }, [property.image, property.gallery, categoryFallback]);

  const safePhotoIndex = Math.min(activePhotoIndex, Math.max(0, gallery.length - 1));
  const currentGalleryPhoto = gallery[safePhotoIndex] || categoryFallback;

  // Sticky Agent Panel state
  const [panelTab, setPanelTab] = useState<'inquire' | 'visit'>('inquire');
  const [formState, setFormState] = useState({
    fullName: '',
    email: '',
    phone: '',
    message: `I would like to receive the architectural dossier and private viewing details for ${property.title}.`,
    visitDate: '',
    visitTime: '11:00 AM — Morning Light',
  });
  const [submittedType, setSubmittedType] = useState<'inquire' | 'visit' | null>(null);

  // Reset gallery & message when navigating between properties
  useEffect(() => {
    setActivePhotoIndex(0);
    setInlineZoomed(false);
    setLightboxZoom(1);
    setSubmittedType(null);
    setPanelTab('inquire');
    setFormState((prev) => ({
      ...prev,
      message: `I would like to receive the architectural dossier and private viewing details for ${property.title}.`,
    }));
  }, [property.id, property.title]);

  // Reset inline & lightbox zoom whenever switching photos
  useEffect(() => {
    setInlineZoomed(false);
    setLightboxZoom(1);
  }, [safePhotoIndex]);

  // Lightbox keyboard navigation & zoom shortcuts
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') {
        setActivePhotoIndex((i) => (i + 1) % gallery.length);
      }
      if (e.key === 'ArrowLeft') {
        setActivePhotoIndex((i) => (i === 0 ? gallery.length - 1 : i - 1));
      }
      if (e.key === '+' || e.key === '=') {
        setLightboxZoom((z) => Math.min(2.5, Number((z + 0.5).toFixed(1))));
      }
      if (e.key === '-') {
        setLightboxZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))));
      }
      if (e.key === '0') {
        setLightboxZoom(1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, gallery.length]);

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!inlineZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      addToast('Property link copied to clipboard', 'success');
    } catch {
      addToast('Share link ready to copy from your address bar', 'info');
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.fullName.trim() || !formState.email.trim()) {
      addToast('Please complete your name and email address', 'info');
      return;
    }
    try {
      await submitInquiryRequest({
        propertyId: property.id,
        inquiryType: panelTab === 'visit' ? 'visit_request' : 'property_inquiry',
        fullName: formState.fullName.trim(),
        email: formState.email.trim(),
        phone: formState.phone.trim(),
        preferredDate: panelTab === 'visit' ? formState.visitDate : undefined,
        preferredTime: panelTab === 'visit' ? formState.visitTime : undefined,
        message: formState.message.trim(),
      });
      setSubmittedType(panelTab);
      addToast(
        panelTab === 'visit'
          ? `Private tour requested for ${property.title}`
          : `Message sent to ${agent.name}`,
        'success'
      );
    } catch (err) {
      addToast(
        err instanceof Error ? err.message : 'Unable to send inquiry right now',
        'info'
      );
    }
  };

  return (
    <div className="bg-alabaster pt-24 pb-24 lg:pt-28 lg:pb-32">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
        {/* Top Breadcrumb Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-stone">
            <Link to="/" className="hover:text-forest transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link to="/properties" className="hover:text-forest transition-colors">
              Properties
            </Link>
            <span>/</span>
            <span className="font-medium text-obsidian truncate max-w-[200px] sm:max-w-none">
              {property.title}
            </span>
          </nav>

          <Link
            to="/properties"
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-stone hover:text-forest transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Portfolio</span>
          </Link>
        </div>

        {/* Property Header Row */}
        <div className="flex flex-col justify-between gap-6 border-b border-hairline pb-8 lg:flex-row lg:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              {property.isNew && (
                <span className="rounded-sm bg-forest px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white">
                  NEW
                </span>
              )}
              <span className="rounded-sm bg-obsidian px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white">
                {property.listingStatus === 'rent'
                  ? 'For Rent'
                  : property.listingStatus === 'commercial'
                  ? 'Commercial'
                  : 'For Sale'}
              </span>
              <span className="rounded-sm border border-hairline bg-white px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.14em] text-obsidian">
                {property.category}
              </span>
              <span className="rounded-sm bg-linen px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.12em] text-forest">
                {property.availability}
              </span>
              <span className="rounded-sm border border-hairline bg-alabaster px-2.5 py-1 text-[10.5px] font-medium text-stone">
                {property.photoSource === 'live_api'
                  ? `Live API Listing · ${property.providerName || 'Verified Provider'}`
                  : property.dataSource === 'live_db'
                  ? 'Live Database Listing'
                  : 'Demo Showcase (Unsplash Architectural Photography)'}
              </span>
            </div>

            <h1 className="font-display text-3xl font-normal tracking-editorial text-obsidian sm:text-4xl lg:text-[3rem] lg:leading-[1.08]">
              {property.title}
            </h1>

            <p className="mt-2.5 flex items-center gap-2 text-sm text-stone sm:text-base">
              <MapPin className="h-4 w-4 text-forest shrink-0" strokeWidth={1.7} />
              <span>{property.address}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 lg:flex-col lg:items-end">
            <p className="font-display text-3xl font-semibold text-obsidian tabular-nums-clean sm:text-4xl">
              {property.priceFormatted}
            </p>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 rounded-sm border border-hairline bg-white px-4 py-2 text-xs font-medium text-obsidian transition-colors hover:border-obsidian"
              >
                <Share2 className="h-3.5 w-3.5" strokeWidth={1.7} />
                <span>Share</span>
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(property.id, property.title, property)}
                className={`inline-flex items-center gap-2 rounded-sm border px-4 py-2 text-xs font-medium transition-colors ${
                  saved
                    ? 'border-forest bg-forest text-white'
                    : 'border-hairline bg-white text-obsidian hover:border-forest hover:text-forest'
                }`}
              >
                <Heart
                  className="h-3.5 w-3.5"
                  strokeWidth={1.7}
                  fill={saved ? 'currentColor' : 'none'}
                />
                <span>{saved ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Large Architectural Image Gallery */}
        <div className="mt-8">
          <div
            onMouseMove={handleStageMouseMove}
            onMouseLeave={() => setInlineZoomed(false)}
            className="relative aspect-[16/10] sm:aspect-[16/9] lg:aspect-[21/10] overflow-hidden rounded-sm bg-linen shadow-editorial"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={currentGalleryPhoto}
                initial={{ opacity: 0.45 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0.45 }}
                transition={{ duration: 0.3 }}
                onClick={() => setInlineZoomed((z) => !z)}
                className={`absolute inset-0 ${inlineZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
              >
                <ArchitecturalImage
                  src={currentGalleryPhoto}
                  alt={`${property.title} — Photograph ${safePhotoIndex + 1}`}
                  category={property.category}
                  width={1600}
                  height={900}
                  wrapperClassName="h-full w-full"
                  className="transition-transform duration-300 ease-out"
                  style={{
                    transform: inlineZoomed ? 'scale(1.85)' : 'scale(1)',
                    transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                  }}
                  priority
                />
              </motion.div>
            </AnimatePresence>

            {/* Gallery Controls */}
            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActivePhotoIndex((i) =>
                      i === 0 ? gallery.length - 1 : i - 1
                    );
                  }}
                  aria-label="Previous photo"
                  className="absolute left-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-sm bg-white/92 text-obsidian shadow-card backdrop-blur-sm transition-all hover:bg-white hover:text-forest"
                >
                  <ChevronLeft className="h-5 w-5" strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActivePhotoIndex((i) => (i + 1) % gallery.length);
                  }}
                  aria-label="Next photo"
                  className="absolute right-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-sm bg-white/92 text-obsidian shadow-card backdrop-blur-sm transition-all hover:bg-white hover:text-forest"
                >
                  <ChevronRight className="h-5 w-5" strokeWidth={1.6} />
                </button>
              </>
            )}

            {/* Counter + Zoom + Fullscreen Lightbox Trigger */}
            <div className="absolute bottom-4 right-4 z-20 flex items-center gap-2">
              <span className="rounded-sm bg-obsidian/80 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm tabular-nums-clean">
                {safePhotoIndex + 1} / {gallery.length}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setInlineZoomed((z) => !z);
                }}
                aria-label={inlineZoomed ? 'Zoom out image' : 'Zoom in image'}
                className="inline-flex items-center gap-1.5 rounded-sm bg-white/95 px-3 py-1.5 text-xs font-medium text-obsidian shadow-sm transition-colors hover:bg-forest hover:text-white"
              >
                {inlineZoomed ? (
                  <>
                    <ZoomOut className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Reset Zoom</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Zoom</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-sm bg-white/95 px-3.5 py-1.5 text-xs font-medium text-obsidian shadow-sm transition-colors hover:bg-forest hover:text-white"
              >
                <Expand className="h-3.5 w-3.5" />
                <span>Full Gallery</span>
              </button>
            </div>
          </div>

          {/* Thumbnail Strip */}
          {gallery.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
              {gallery.map((photo, idx) => (
                <button
                  key={`${photo}-${idx}`}
                  type="button"
                  onClick={() => setActivePhotoIndex(idx)}
                  aria-label={`View gallery image ${idx + 1}`}
                  aria-current={idx === safePhotoIndex ? 'true' : undefined}
                  className={`relative block aspect-[16/10] overflow-hidden rounded-sm border-2 transition-all duration-300 ${
                    idx === safePhotoIndex
                      ? 'border-forest opacity-100 shadow-sm'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <ArchitecturalImage
                    src={photo}
                    alt={`${property.title} thumbnail ${idx + 1}`}
                    category={property.category}
                    width={400}
                    height={250}
                    wrapperClassName="h-full w-full"
                    priority
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Main 2-Column Content + Sticky Agent Panel */}
        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Narrative & Specifications Column */}
          <div className="lg:col-span-8 space-y-12">
            {/* Key Specs Bar */}
            <div className="grid grid-cols-2 gap-4 rounded-sm border border-hairline bg-white p-6 sm:grid-cols-3 md:grid-cols-5">
              <div>
                <p className="flex items-center gap-1.5 text-xs text-stone">
                  <BedDouble className="h-3.5 w-3.5 text-forest" strokeWidth={1.6} />
                  <span>Bedrooms</span>
                </p>
                <p className="mt-1.5 font-display text-xl font-medium text-obsidian tabular-nums-clean">
                  {property.bedrooms > 0 ? property.bedrooms : 'Commercial'}
                </p>
              </div>
              <div className="border-l border-hairline pl-4">
                <p className="flex items-center gap-1.5 text-xs text-stone">
                  <Bath className="h-3.5 w-3.5 text-forest" strokeWidth={1.6} />
                  <span>Bathrooms</span>
                </p>
                <p className="mt-1.5 font-display text-xl font-medium text-obsidian tabular-nums-clean">
                  {property.bathrooms}
                </p>
              </div>
              <div className="sm:border-l sm:border-hairline sm:pl-4">
                <p className="flex items-center gap-1.5 text-xs text-stone">
                  <Maximize2 className="h-3.5 w-3.5 text-forest" strokeWidth={1.6} />
                  <span>Interior Area</span>
                </p>
                <p className="mt-1.5 font-display text-xl font-medium text-obsidian tabular-nums-clean">
                  {property.areaSqFt.toLocaleString()}{' '}
                  <span className="text-xs font-normal text-stone">sq ft</span>
                </p>
              </div>
              <div className="border-l border-hairline pl-4">
                <p className="flex items-center gap-1.5 text-xs text-stone">
                  <Calendar className="h-3.5 w-3.5 text-forest" strokeWidth={1.6} />
                  <span>Year Built</span>
                </p>
                <p className="mt-1.5 font-display text-xl font-medium text-obsidian tabular-nums-clean">
                  {property.yearBuilt}
                </p>
              </div>
              <div className="md:border-l md:border-hairline md:pl-4">
                <p className="flex items-center gap-1.5 text-xs text-stone">
                  <Car className="h-3.5 w-3.5 text-forest" strokeWidth={1.6} />
                  <span>Parking</span>
                </p>
                <p className="mt-1.5 font-display text-xl font-medium text-obsidian tabular-nums-clean">
                  {property.parkingSpaces > 0
                    ? `${property.parkingSpaces} Spaces`
                    : 'Private Access'}
                </p>
              </div>
            </div>

            {/* Editorial Description */}
            <section>
              <p className="editorial-eyebrow text-forest mb-2">Architectural Overview</p>
              <h2 className="font-display text-2xl font-medium text-obsidian sm:text-3xl">
                {property.subtitle}
              </h2>
              <p className="mt-4 text-[15.5px] leading-[1.85] text-stone">
                {property.description}
              </p>

              <div className="mt-7 rounded-sm border border-hairline bg-linen/70 p-6">
                <h3 className="font-display text-base font-medium text-obsidian mb-4">
                  Signature Highlights
                </h3>
                <ul className="space-y-3">
                  {property.architecturalHighlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex items-start gap-3 text-sm text-obsidian/85 leading-relaxed"
                    >
                      <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-forest text-white">
                        <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
                      </span>
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Property Amenities */}
            <section className="border-t border-hairline pt-10">
              <p className="editorial-eyebrow text-forest mb-2">Lifestyle &amp; Comfort</p>
              <h2 className="font-display text-2xl font-medium text-obsidian mb-6">
                Property Amenities
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                {property.amenities.map((amenity) => (
                  <div
                    key={amenity}
                    className="flex items-center gap-3 rounded-sm border border-hairline bg-white px-4 py-3.5 text-sm text-obsidian"
                  >
                    <Check className="h-4 w-4 shrink-0 text-forest" strokeWidth={1.8} />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Property Features Table */}
            <section className="border-t border-hairline pt-10">
              <p className="editorial-eyebrow text-forest mb-2">Technical Dossier</p>
              <h2 className="font-display text-2xl font-medium text-obsidian mb-6">
                Property Features &amp; Specifications
              </h2>
              <div className="overflow-hidden rounded-sm border border-hairline bg-white divide-y divide-hairline">
                {property.features.map((feat) => (
                  <div
                    key={feat.label}
                    className="grid grid-cols-1 gap-1 px-6 py-4 sm:grid-cols-12 sm:items-center"
                  >
                    <span className="text-xs font-medium uppercase tracking-[0.12em] text-stone sm:col-span-5">
                      {feat.label}
                    </span>
                    <span className="text-sm font-medium text-obsidian sm:col-span-7">
                      {feat.value}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Location & Neighborhood Information */}
            <section className="border-t border-hairline pt-10">
              <p className="editorial-eyebrow text-forest mb-2">Location &amp; Setting</p>
              <h2 className="font-display text-2xl font-medium text-obsidian">
                {property.neighborhood}, {property.location}
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-stone">
                {property.neighborhoodHighlights.summary}
              </p>

              {/* Scores + Address Visual Card */}
              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-12">
                <div className="md:col-span-5 rounded-sm border border-hairline bg-linen p-6 flex flex-col justify-between">
                  <div>
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-sm bg-forest text-white mb-4">
                      <Compass className="h-5 w-5" strokeWidth={1.5} />
                    </div>
                    <p className="text-xs uppercase tracking-[0.13em] text-stone">
                      Verified Residence Address
                    </p>
                    <p className="mt-1.5 font-display text-base font-medium text-obsidian">
                      {property.address}
                    </p>
                  </div>

                  <div className="mt-6 space-y-3 border-t border-hairline pt-5">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-stone">Walkability Score</span>
                        <span className="font-semibold text-obsidian tabular-nums-clean">
                          {property.neighborhoodHighlights.walkScore} / 100
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white overflow-hidden">
                        <div
                          className="h-full bg-forest"
                          style={{
                            width: `${property.neighborhoodHighlights.walkScore}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-stone">Transit Access</span>
                        <span className="font-semibold text-obsidian tabular-nums-clean">
                          {property.neighborhoodHighlights.transitScore} / 100
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white overflow-hidden">
                        <div
                          className="h-full bg-forest/75"
                          style={{
                            width: `${property.neighborhoodHighlights.transitScore}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Nearby Landmarks */}
                <div className="md:col-span-7 rounded-sm border border-hairline bg-white p-6">
                  <h3 className="font-display text-base font-medium text-obsidian mb-4">
                    Neighborhood Landmarks
                  </h3>
                  <div className="divide-y divide-hairline">
                    {property.neighborhoodHighlights.nearby.map((item) => (
                      <div
                        key={item.place}
                        className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                      >
                        <div>
                          <p className="text-sm font-medium text-obsidian">{item.place}</p>
                          <p className="text-xs text-stone">{item.category}</p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-sm bg-alabaster px-2.5 py-1 text-xs font-medium text-forest shrink-0">
                          <Clock className="h-3 w-3" />
                          {item.distance}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Right: Sticky Contact Agent Panel */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28">
            <div className="rounded-sm border border-hairline bg-white p-6 sm:p-7 shadow-editorial">
              {/* Assigned Advisor Header */}
              <div className="flex items-center gap-4 border-b border-hairline pb-5">
                <button
                  type="button"
                  onClick={() => openAgentProfile(agent)}
                  className="relative block h-16 w-16 shrink-0 overflow-hidden rounded-full border border-hairline focus:outline-none"
                >
                  <ArchitecturalImage
                    src={agent.image}
                    alt={agent.name}
                    fallbackSrc={LOCAL_PORTRAIT_FALLBACK}
                    width={160}
                    height={160}
                    wrapperClassName="h-full w-full"
                    className="object-top"
                    priority
                  />
                </button>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-forest">
                    Listing Advisor
                  </p>
                  <button
                    type="button"
                    onClick={() => openAgentProfile(agent)}
                    className="block truncate font-display text-lg font-medium text-obsidian hover:text-forest text-left"
                  >
                    {agent.name}
                  </button>
                  <p className="truncate text-xs text-stone">{agent.designation}</p>
                </div>
              </div>

              {/* Quick Direct Contact Links */}
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-stone">
                <a
                  href={`tel:${agent.phone}`}
                  className="inline-flex items-center gap-1.5 hover:text-forest tabular-nums-clean"
                >
                  <Phone className="h-3.5 w-3.5 text-forest" />
                  {agent.phone}
                </a>
                <a
                  href={`mailto:${agent.email}`}
                  className="inline-flex items-center gap-1.5 hover:text-forest"
                >
                  <Mail className="h-3.5 w-3.5 text-forest" />
                  {agent.email}
                </a>
              </div>

              {/* Mode Switcher Tabs */}
              <div className="mt-6 grid grid-cols-2 rounded-sm border border-hairline bg-alabaster p-1">
                <button
                  type="button"
                  onClick={() => {
                    setPanelTab('inquire');
                    setSubmittedType(null);
                  }}
                  className={`rounded-sm py-2 text-xs font-medium transition-colors ${
                    panelTab === 'inquire'
                      ? 'bg-white text-obsidian shadow-sm'
                      : 'text-stone hover:text-obsidian'
                  }`}
                >
                  Contact Agent
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPanelTab('visit');
                    setSubmittedType(null);
                  }}
                  className={`rounded-sm py-2 text-xs font-medium transition-colors ${
                    panelTab === 'visit'
                      ? 'bg-white text-obsidian shadow-sm'
                      : 'text-stone hover:text-obsidian'
                  }`}
                >
                  Schedule a Visit
                </button>
              </div>

              {submittedType ? (
                <div className="mt-6 rounded-sm border border-forest/25 bg-forest-muted p-6 text-center">
                  <CheckCircle2 className="mx-auto h-9 w-9 text-forest" strokeWidth={1.6} />
                  <h3 className="mt-3 font-display text-lg font-medium text-obsidian">
                    {submittedType === 'visit'
                      ? 'Private Viewing Requested'
                      : 'Inquiry Received'}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone">
                    Thank you, {formState.fullName}. {agent.name} will contact you shortly
                    {submittedType === 'visit' && formState.visitDate
                      ? ` to confirm your ${formState.visitDate} viewing.`
                      : ' with the full architectural dossier.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedType(null)}
                    className="mt-4 text-xs font-medium text-forest underline"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} className="mt-5 space-y-3.5">
                  <div>
                    <label
                      htmlFor="agent-fullname"
                      className="block text-[11px] font-medium uppercase tracking-[0.12em] text-stone mb-1"
                    >
                      Full Name
                    </label>
                    <input
                      id="agent-fullname"
                      type="text"
                      required
                      value={formState.fullName}
                      onChange={(e) =>
                        setFormState((p) => ({ ...p, fullName: e.target.value }))
                      }
                      placeholder="Your full name"
                      className="w-full rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="agent-email"
                      className="block text-[11px] font-medium uppercase tracking-[0.12em] text-stone mb-1"
                    >
                      Email
                    </label>
                    <input
                      id="agent-email"
                      type="email"
                      required
                      value={formState.email}
                      onChange={(e) =>
                        setFormState((p) => ({ ...p, email: e.target.value }))
                      }
                      placeholder="you@domain.com"
                      className="w-full rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="agent-phone"
                      className="block text-[11px] font-medium uppercase tracking-[0.12em] text-stone mb-1"
                    >
                      Phone
                    </label>
                    <input
                      id="agent-phone"
                      type="tel"
                      value={formState.phone}
                      onChange={(e) =>
                        setFormState((p) => ({ ...p, phone: e.target.value }))
                      }
                      placeholder="+1 (555) 000-0000"
                      className="w-full rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                    />
                  </div>

                  {panelTab === 'visit' && (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="visit-date"
                          className="block text-[11px] font-medium uppercase tracking-[0.12em] text-stone mb-1"
                        >
                          Preferred Date
                        </label>
                        <input
                          id="visit-date"
                          type="date"
                          required
                          value={formState.visitDate}
                          onChange={(e) =>
                            setFormState((p) => ({ ...p, visitDate: e.target.value }))
                          }
                          className="w-full rounded-sm border border-hairline bg-alabaster px-3 py-2 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="visit-time"
                          className="block text-[11px] font-medium uppercase tracking-[0.12em] text-stone mb-1"
                        >
                          Time Window
                        </label>
                        <select
                          id="visit-time"
                          value={formState.visitTime}
                          onChange={(e) =>
                            setFormState((p) => ({ ...p, visitTime: e.target.value }))
                          }
                          className="w-full rounded-sm border border-hairline bg-alabaster px-2.5 py-2 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                        >
                          <option>10:00 AM — Morning</option>
                          <option>11:00 AM — Morning Light</option>
                          <option>2:30 PM — Afternoon</option>
                          <option>5:30 PM — Twilight Tour</option>
                        </select>
                      </div>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="agent-message"
                      className="block text-[11px] font-medium uppercase tracking-[0.12em] text-stone mb-1"
                    >
                      Message
                    </label>
                    <textarea
                      id="agent-message"
                      rows={3}
                      value={formState.message}
                      onChange={(e) =>
                        setFormState((p) => ({ ...p, message: e.target.value }))
                      }
                      className="w-full rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none resize-none"
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2.5 pt-2">
                    <button
                      type="submit"
                      className="w-full rounded-sm bg-forest py-3.5 text-sm font-medium text-white transition-colors hover:bg-forest-dark"
                    >
                      {panelTab === 'visit' ? 'Confirm Visit Request' : 'Contact Agent'}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setPanelTab((t) => (t === 'visit' ? 'inquire' : 'visit'))
                      }
                      className="w-full rounded-sm border border-obsidian/20 bg-white py-3 text-sm font-medium text-obsidian transition-colors hover:border-obsidian"
                    >
                      {panelTab === 'visit' ? 'Switch to General Inquiry' : 'Schedule a Visit'}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleWishlist(property.id, property.title, property)}
                      className={`flex w-full items-center justify-center gap-2 rounded-sm border py-3 text-sm font-medium transition-colors ${
                        saved
                          ? 'border-forest bg-forest-muted text-forest'
                          : 'border-hairline bg-alabaster text-obsidian hover:border-forest hover:text-forest'
                      }`}
                    >
                      <Heart
                        className="h-4 w-4"
                        strokeWidth={1.7}
                        fill={saved ? 'currentColor' : 'none'}
                      />
                      <span>{saved ? 'Saved to Wishlist' : 'Add to Wishlist'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </aside>
        </div>

        {/* Similar Properties */}
        <section className="mt-24 border-t border-hairline pt-16">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="editorial-eyebrow text-forest mb-2">Continue Exploring</p>
              <h2 className="font-display text-3xl font-normal tracking-editorial text-obsidian">
                Similar Architectural Residences
              </h2>
            </div>
            <Link
              to="/properties"
              className="text-sm font-medium text-forest hover:underline"
            >
              Browse Entire Portfolio
            </Link>
          </div>
          <PropertyGrid properties={similarProperties} viewMode="grid" />
        </section>
      </div>

      {/* Full-Screen Gallery Lightbox with Zoom & Thumbnail Strip */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[85] flex flex-col items-center justify-between bg-obsidian/95 p-4 sm:p-8 backdrop-blur-md"
          >
            {/* Top Toolbar */}
            <div
              className="flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 pb-4 text-white"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <p className="font-display text-lg font-medium">{property.title}</p>
                <p className="text-xs text-white/65 tabular-nums-clean">
                  Photograph {safePhotoIndex + 1} of {gallery.length} · Zoom {Math.round(lightboxZoom * 100)}%
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))
                  }
                  disabled={lightboxZoom <= 1}
                  aria-label="Zoom out"
                  className="flex h-10 w-10 items-center justify-center rounded-sm border border-white/25 text-white transition-colors hover:bg-white hover:text-obsidian disabled:opacity-40"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxZoom((z) => Math.min(2.5, Number((z + 0.5).toFixed(1))))
                  }
                  disabled={lightboxZoom >= 2.5}
                  aria-label="Zoom in"
                  className="flex h-10 w-10 items-center justify-center rounded-sm border border-white/25 text-white transition-colors hover:bg-white hover:text-obsidian disabled:opacity-40"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                {lightboxZoom > 1 && (
                  <button
                    type="button"
                    onClick={() => setLightboxZoom(1)}
                    aria-label="Reset zoom"
                    className="flex h-10 items-center gap-1.5 rounded-sm border border-white/25 px-3 text-xs font-medium text-white transition-colors hover:bg-white hover:text-obsidian"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close gallery"
                  className="flex h-10 w-10 items-center justify-center rounded-sm border border-white/25 text-white transition-colors hover:bg-white hover:text-obsidian"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Center Zoomable Image Stage */}
            <div
              className="relative flex w-full max-w-6xl flex-1 items-center justify-center overflow-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={currentGalleryPhoto}
                alt={`${property.title} full view ${safePhotoIndex + 1}`}
                referrerPolicy="no-referrer"
                onClick={() => setLightboxZoom((z) => (z > 1 ? 1 : 2))}
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.endsWith(categoryFallback)) {
                    target.src = categoryFallback;
                  }
                }}
                style={{ transform: `scale(${lightboxZoom})` }}
                className={`max-h-[68vh] w-auto max-w-full rounded-sm object-contain transition-transform duration-300 ease-out ${
                  lightboxZoom > 1 ? 'cursor-zoom-out' : 'cursor-zoom-in'
                }`}
              />

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActivePhotoIndex((i) =>
                        i === 0 ? gallery.length - 1 : i - 1
                      )
                    }
                    aria-label="Previous image"
                    className="fixed left-4 sm:left-8 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-sm bg-white/15 text-white backdrop-blur-md hover:bg-white hover:text-obsidian"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActivePhotoIndex((i) => (i + 1) % gallery.length)
                    }
                    aria-label="Next image"
                    className="fixed right-4 sm:right-8 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-sm bg-white/15 text-white backdrop-blur-md hover:bg-white hover:text-obsidian"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Lightbox Bottom Thumbnail Strip */}
            {gallery.length > 1 && (
              <div
                className="mt-4 flex w-full max-w-3xl items-center justify-center gap-2.5 overflow-x-auto pb-1"
                onClick={(e) => e.stopPropagation()}
              >
                {gallery.map((photo, idx) => (
                  <button
                    key={`lb-${photo}-${idx}`}
                    type="button"
                    onClick={() => setActivePhotoIndex(idx)}
                    aria-label={`Select gallery photograph ${idx + 1}`}
                    className={`relative block h-14 w-20 shrink-0 overflow-hidden rounded-sm border-2 transition-all ${
                      idx === safePhotoIndex
                        ? 'border-white opacity-100 scale-105'
                        : 'border-transparent opacity-55 hover:opacity-90'
                    }`}
                  >
                    <ArchitecturalImage
                      src={photo}
                      alt={`${property.title} lightbox thumbnail ${idx + 1}`}
                      category={property.category}
                      width={200}
                      height={140}
                      wrapperClassName="h-full w-full"
                      priority
                    />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
