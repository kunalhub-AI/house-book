import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, MapPin, BedDouble, Bath, Maximize2, ArrowRight } from 'lucide-react';
import { Property } from '../types';
import { ArchitecturalImage } from './ArchitecturalImage';
import { useApp } from '../context/AppContext';

interface PropertyCardProps {
  property: Property;
  viewMode?: 'grid' | 'list';
  index?: number;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  viewMode = 'grid',
  index = 0,
}) => {
  const { isWishlisted, toggleWishlist } = useApp();
  const saved = isWishlisted(property.id);

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(property.id, property.title, property);
  };

  const statusLabel =
    property.listingStatus === 'rent'
      ? 'For Rent'
      : property.listingStatus === 'commercial'
      ? 'Commercial'
      : 'For Sale';

  const provenanceLabel =
    property.dataSource === 'live_api'
      ? 'Verified Live API'
      : property.dataSource === 'live_db'
      ? 'Live Database'
      : 'Demo Showcase';

  if (viewMode === 'list') {
    return (
      <motion.article
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: Math.min(index * 0.04, 0.2) }}
        className="group grid grid-cols-1 overflow-hidden rounded-sm border border-hairline bg-white shadow-card transition-all duration-500 hover:-translate-y-0.5 hover:shadow-card-hover md:grid-cols-12"
      >
        <Link
          to={`/properties/${property.id}`}
          className="relative block aspect-[16/10] md:aspect-auto md:min-h-[250px] md:col-span-5 overflow-hidden"
        >
          <ArchitecturalImage
            src={property.image}
            alt={property.title}
            category={property.category}
            width={800}
            height={600}
            priority={index < 3}
            wrapperClassName="h-full w-full"
            className="transition-transform duration-700 ease-out group-hover:scale-105"
          />

          <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
            {property.isNew && (
              <span className="rounded-sm bg-forest px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white shadow-sm">
                NEW
              </span>
            )}
            {property.badge && (
              <span className="rounded-sm bg-white/95 px-3 py-1 text-[10.5px] font-medium uppercase tracking-[0.12em] text-obsidian backdrop-blur-sm">
                {property.badge}
              </span>
            )}
            <span className="rounded-sm bg-obsidian/80 px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.12em] text-white backdrop-blur-sm">
              {statusLabel}
            </span>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            onClick={handleWishlistClick}
            aria-label={saved ? `Remove ${property.title} from wishlist` : `Save ${property.title} to wishlist`}
            className={`absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 ${
              saved
                ? 'border-forest bg-forest text-white'
                : 'border-white/50 bg-white/88 text-obsidian hover:bg-white hover:text-forest'
            }`}
          >
            <Heart
              className="h-4 w-4"
              strokeWidth={1.7}
              fill={saved ? 'currentColor' : 'none'}
            />
          </motion.button>
        </Link>

        <div className="flex flex-col justify-between p-6 md:col-span-7 md:p-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="editorial-eyebrow text-forest">{property.category}</span>
                <span className="text-xs text-hairline">•</span>
                <span className="text-[11px] font-medium text-stone">{property.availability}</span>
              </div>
              <span className="font-display text-xl font-semibold text-obsidian tabular-nums-clean">
                {property.priceFormatted}
              </span>
            </div>

            <Link to={`/properties/${property.id}`} className="mt-2 block">
              <h3 className="font-display text-2xl font-medium text-obsidian transition-colors duration-300 group-hover:text-forest">
                {property.title}
              </h3>
            </Link>

            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-stone">
              <MapPin className="h-3.5 w-3.5 text-forest shrink-0" strokeWidth={1.7} />
              <span>{property.location}</span>
            </p>

            <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-stone">
              {property.description}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-5">
            <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-obsidian/80 tabular-nums-clean">
              {property.bedrooms > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <BedDouble className="h-4 w-4 text-stone" strokeWidth={1.5} />
                  {property.bedrooms} {property.bedrooms === 1 ? 'Bed' : 'Beds'}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Bath className="h-4 w-4 text-stone" strokeWidth={1.5} />
                {property.bathrooms} {property.bathrooms === 1 ? 'Bath' : 'Baths'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Maximize2 className="h-3.5 w-3.5 text-stone" strokeWidth={1.5} />
                {property.areaSqFt.toLocaleString()} sq ft
              </span>
              <span className="rounded-sm bg-linen px-2 py-0.5 text-[10.5px] text-stone">
                {provenanceLabel}
              </span>
            </div>

            <Link
              to={`/properties/${property.id}`}
              className="group/btn inline-flex items-center gap-2 text-sm font-medium text-forest transition-colors hover:text-forest-dark"
            >
              <span>View Details</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1"
                strokeWidth={1.7}
              />
            </Link>
          </div>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.5,
        delay: Math.min((index % 3) * 0.06, 0.18),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group flex h-full flex-col overflow-hidden rounded-sm border border-hairline bg-white shadow-card transition-all duration-500 hover:-translate-y-1 hover:shadow-card-hover"
    >
      {/* Property Photograph */}
      <Link
        to={`/properties/${property.id}`}
        className="relative block aspect-[4/3] w-full shrink-0 overflow-hidden"
      >
        <ArchitecturalImage
          src={property.image}
          alt={property.title}
          category={property.category}
          width={800}
          height={600}
          priority={index < 3}
          wrapperClassName="h-full w-full"
          className="transition-transform duration-700 ease-out group-hover:scale-105"
        />

        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-obsidian/25 to-transparent"
          aria-hidden="true"
        />

        {/* Top-Left Badges (Green NEW badge driven by actual listing createdAt timestamp) */}
        <div className="absolute top-4 left-4 flex flex-wrap items-center gap-1.5 max-w-[78%]">
          {property.isNew && (
            <span className="rounded-sm bg-forest px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white shadow-sm">
              NEW
            </span>
          )}
          <span className="rounded-sm bg-white/95 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.13em] text-obsidian backdrop-blur-sm">
            {property.badge || (property.featured ? 'Featured' : statusLabel)}
          </span>
          {property.listingStatus !== 'buy' && (
            <span className="rounded-sm bg-obsidian/80 px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.12em] text-white backdrop-blur-sm">
              {statusLabel}
            </span>
          )}
        </div>

        {/* Top-Right Animated Wishlist Heart */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.85 }}
          onClick={handleWishlistClick}
          aria-label={
            saved
              ? `Remove ${property.title} from wishlist`
              : `Save ${property.title} to wishlist`
          }
          className={`absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-colors duration-300 ${
            saved
              ? 'border-forest bg-forest text-white shadow-sm'
              : 'border-white/60 bg-white/90 text-obsidian hover:border-white hover:bg-white hover:text-forest'
          }`}
        >
          <Heart
            className="h-4 w-4"
            strokeWidth={1.7}
            fill={saved ? 'currentColor' : 'none'}
          />
        </motion.button>
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-forest">
              {property.category}
            </span>
            <span className="font-display text-lg font-semibold text-obsidian tabular-nums-clean">
              {property.priceFormatted}
            </span>
          </div>

          <Link to={`/properties/${property.id}`} className="mt-2 block">
            <h3 className="font-display text-[20px] font-medium leading-snug text-obsidian transition-colors duration-300 group-hover:text-forest">
              {property.title}
            </h3>
          </Link>

          <p className="mt-1.5 flex items-center gap-1.5 text-[13.5px] text-stone">
            <MapPin className="h-3.5 w-3.5 text-forest/80 shrink-0" strokeWidth={1.7} />
            <span className="truncate">{property.location}</span>
          </p>
        </div>

        <div className="mt-5">
          {/* Specs Strip */}
          <div className="flex items-center justify-between border-y border-hairline py-3.5 text-xs font-medium text-obsidian/80 tabular-nums-clean">
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="h-3.5 w-3.5 text-stone" strokeWidth={1.6} />
              {property.bedrooms > 0 ? `${property.bedrooms} Beds` : 'Commercial'}
            </span>
            <span className="h-3 w-px bg-hairline" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5">
              <Bath className="h-3.5 w-3.5 text-stone" strokeWidth={1.6} />
              {property.bathrooms} Baths
            </span>
            <span className="h-3 w-px bg-hairline" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5">
              <Maximize2 className="h-3.5 w-3.5 text-stone" strokeWidth={1.6} />
              {property.areaSqFt.toLocaleString()} sq ft
            </span>
          </div>

          {/* Action Row */}
          <div className="mt-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="truncate text-xs text-stone">{property.availability}</span>
              <span className="rounded-sm bg-linen px-1.5 py-0.5 text-[10px] text-stone shrink-0">
                {provenanceLabel}
              </span>
            </div>
            <Link
              to={`/properties/${property.id}`}
              className="group/link inline-flex shrink-0 items-center gap-1.5 text-[13.5px] font-medium text-obsidian transition-colors duration-300 hover:text-forest"
            >
              <span>View Details</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover/link:translate-x-1"
                strokeWidth={1.8}
              />
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
};
