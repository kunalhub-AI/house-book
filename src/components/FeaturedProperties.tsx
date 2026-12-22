import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PropertyGrid } from './PropertyGrid';
import { FeaturedCarousel } from './FeaturedCarousel';
import { Reveal } from './Reveal';

export const FeaturedProperties: React.FC = () => {
  const { featuredProperties, isInitialLoading, backendError, refreshCatalog } = useApp();

  return (
    <section
      id="featured-properties"
      className="bg-alabaster pt-24 pb-24 lg:pt-28 lg:pb-32 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
        {/* Section Header */}
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end mb-12">
          <div className="max-w-2xl">
            <p className="editorial-eyebrow text-forest mb-3">Selected Portfolio</p>
            <h2 className="font-display text-3xl font-normal tracking-editorial text-obsidian sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
              Exceptional Properties.
              <br />
              Extraordinary Living.
            </h2>
            <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-stone">
              Explore a curated selection of beautiful properties chosen for your lifestyle.
            </p>
          </div>

          <Link
            to="/properties"
            className="group inline-flex items-center gap-2.5 self-start md:self-auto rounded-sm border border-obsidian/20 bg-white px-6 py-3.5 text-sm font-medium text-obsidian transition-all duration-300 hover:border-forest hover:bg-forest hover:text-white"
          >
            <span>View All Properties</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              strokeWidth={1.7}
            />
          </Link>
        </Reveal>

        {/* 5-Frame Architectural Property Carousel */}
        <FeaturedCarousel />

        {/* 6 Curated Property Cards (with Loading & Error handling) */}
        {isInitialLoading && featuredProperties.length === 0 ? (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-sm border border-hairline bg-white"
              >
                <div className="aspect-[4/3] skeleton-shimmer" />
                <div className="p-6 space-y-3">
                  <div className="h-4 w-1/3 skeleton-shimmer rounded-sm" />
                  <div className="h-6 w-3/4 skeleton-shimmer rounded-sm" />
                  <div className="h-4 w-1/2 skeleton-shimmer rounded-sm" />
                </div>
              </div>
            ))}
          </div>
        ) : backendError && featuredProperties.length === 0 ? (
          <div className="rounded-sm border border-hairline bg-white p-10 text-center shadow-card">
            <p className="font-display text-xl font-medium text-obsidian">
              Unable to load live properties from the backend
            </p>
            <p className="mt-2 text-sm text-stone">{backendError}</p>
            <button
              type="button"
              onClick={refreshCatalog}
              className="mt-5 inline-flex items-center gap-2 rounded-sm bg-forest px-5 py-2.5 text-sm font-medium text-white hover:bg-forest-dark"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Retry Connection</span>
            </button>
          </div>
        ) : (
          <PropertyGrid properties={featuredProperties} viewMode="grid" />
        )}

        {/* Secondary Centered Editorial Link on Mobile */}
        <div className="mt-12 flex justify-center md:hidden">
          <Link
            to="/properties"
            className="inline-flex items-center gap-2 rounded-sm bg-forest px-7 py-3.5 text-sm font-medium text-white hover:bg-forest-dark"
          >
            <span>View All Properties</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};
