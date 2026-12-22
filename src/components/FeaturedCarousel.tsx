import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, MapPin, ArrowRight, Pause, Play } from 'lucide-react';
import { FEATURED_CAROUSEL_FRAMES } from '../data/properties';
import { ArchitecturalImage } from './ArchitecturalImage';

const AUTOPLAY_INTERVAL_MS = 5500;

export const FeaturedCarousel: React.FC = () => {
  const frames = FEATURED_CAROUSEL_FRAMES;
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  // Touch swipe tracking for mobile
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const goToIndex = useCallback(
    (nextIndex: number) => {
      const normalized = ((nextIndex % frames.length) + frames.length) % frames.length;
      setDirection(nextIndex >= activeIndex ? 1 : -1);
      setActiveIndex(normalized);
    },
    [activeIndex, frames.length]
  );

  const handlePrev = useCallback(() => {
    setDirection(-1);
    setActiveIndex((prev) => (prev === 0 ? frames.length - 1 : prev - 1));
  }, [frames.length]);

  const handleNext = useCallback(() => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % frames.length);
  }, [frames.length]);

  // Automatic sliding with pause-on-hover
  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % frames.length);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, frames.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current !== null && touchStartYRef.current !== null) {
      const dx = e.changedTouches[0].clientX - touchStartXRef.current;
      const dy = e.changedTouches[0].clientY - touchStartYRef.current;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) handleNext();
        else handlePrev();
      }
    }
    touchStartXRef.current = null;
    touchStartYRef.current = null;
    setIsPaused(false);
  };

  const current = frames[activeIndex];

  return (
    <div
      className="mb-16 overflow-hidden rounded-sm border border-hairline bg-white shadow-editorial"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured Property Showcase Carousel"
    >
      {/* Main Responsive Stage */}
      <div className="relative aspect-[4/3] sm:aspect-[16/9] lg:aspect-[21/9] w-full overflow-hidden bg-linen">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={current.id}
            custom={direction}
            initial={{ opacity: 0.25, x: direction * 36 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0.25, x: direction * -36 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <ArchitecturalImage
              src={current.image}
              alt={`${current.categoryLabel} — ${current.title}`}
              category={current.categoryLabel}
              width={1800}
              height={900}
              wrapperClassName="h-full w-full"
              priority
            />
            {/* Gentle editorial vignette for balanced legibility */}
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/55 via-obsidian/15 to-transparent"
              aria-hidden="true"
            />
          </motion.div>
        </AnimatePresence>

        {/* Top Bar: Frame Category Badge & Pause Status */}
        <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between gap-3 sm:top-6 sm:left-6 sm:right-6">
          <div className="inline-flex items-center gap-2 rounded-sm border border-white/50 bg-white/92 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-forest shadow-sm backdrop-blur-md">
            <span>{current.frameLabel}</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-block rounded-sm bg-obsidian/70 px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.12em] text-white/90 backdrop-blur-sm">
              {current.photoSource === 'live_api'
                ? 'Live Listing Photo'
                : 'Architectural Showcase'}
            </span>
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
              className="flex h-8 w-8 items-center justify-center rounded-sm bg-white/90 text-obsidian shadow-sm backdrop-blur-md transition-colors hover:bg-white hover:text-forest"
            >
              {isPaused ? (
                <Play className="h-3.5 w-3.5" strokeWidth={1.8} />
              ) : (
                <Pause className="h-3.5 w-3.5" strokeWidth={1.8} />
              )}
            </button>
          </div>
        </div>

        {/* Previous / Next Arrow Controls */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous property frame"
          className="absolute left-4 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-sm border border-white/60 bg-white/92 text-obsidian shadow-card backdrop-blur-md transition-all duration-300 hover:border-forest hover:bg-forest hover:text-white sm:left-6"
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={1.7} />
        </button>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next property frame"
          className="absolute right-4 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-sm border border-white/60 bg-white/92 text-obsidian shadow-card backdrop-blur-md transition-all duration-300 hover:border-forest hover:bg-forest hover:text-white sm:right-6"
        >
          <ChevronRight className="h-5 w-5" strokeWidth={1.7} />
        </button>

        {/* Light-Theme Editorial Overlay Card (Desktop) */}
        <div className="hidden md:block absolute bottom-6 left-6 right-6 z-10">
          <div className="flex items-end justify-between gap-6">
            <motion.div
              key={`overlay-${current.id}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-xl rounded-sm border border-hairline/90 bg-white/95 p-6 shadow-panel backdrop-blur-md"
            >
              <div className="flex items-center justify-between gap-4">
                <p className="editorial-eyebrow text-forest">{current.categoryLabel}</p>
                <span className="font-display text-lg font-semibold text-obsidian tabular-nums-clean">
                  {current.priceFormatted}
                </span>
              </div>

              <h3 className="mt-1.5 font-display text-2xl font-medium text-obsidian">
                {current.title}
              </h3>

              <p className="mt-1 flex items-center gap-1.5 text-xs text-stone">
                <MapPin className="h-3.5 w-3.5 text-forest" strokeWidth={1.7} />
                <span>{current.location}</span>
              </p>

              <p className="mt-3 text-sm leading-relaxed text-stone line-clamp-2">
                {current.summary}
              </p>

              <div className="mt-4">
                <Link
                  to={`/properties/${current.propertyId}`}
                  className="group inline-flex items-center gap-2 rounded-sm bg-forest px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-forest-dark"
                >
                  <span>Explore Property</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                    strokeWidth={1.8}
                  />
                </Link>
              </div>
            </motion.div>

            {/* Frame Counter Pill */}
            <div className="rounded-sm border border-white/50 bg-white/92 px-3.5 py-2 text-xs font-semibold text-obsidian shadow-sm backdrop-blur-md tabular-nums-clean">
              0{activeIndex + 1} <span className="text-stone font-normal">/ 0{frames.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Light-Theme Overlay Details Panel (Zero Image Crowding on Small Screens) */}
      <div className="block md:hidden border-t border-hairline bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="editorial-eyebrow text-forest">{current.categoryLabel}</p>
          <span className="font-display text-base font-semibold text-obsidian tabular-nums-clean">
            {current.priceFormatted}
          </span>
        </div>
        <h3 className="mt-1.5 font-display text-xl font-medium text-obsidian">
          {current.title}
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-stone">
          <MapPin className="h-3.5 w-3.5 text-forest" />
          <span>{current.location}</span>
        </p>
        <p className="mt-2.5 text-xs leading-relaxed text-stone">{current.summary}</p>
        <Link
          to={`/properties/${current.propertyId}`}
          className="mt-4 inline-flex items-center gap-2 rounded-sm bg-forest px-4 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-white hover:bg-forest-dark"
        >
          <span>Explore Property</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* 5 Interactive Navigation Indicators Strip */}
      <div className="grid grid-cols-5 divide-x divide-hairline border-t border-hairline bg-alabaster">
        {frames.map((frame, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={frame.id}
              type="button"
              onClick={() => goToIndex(idx)}
              aria-label={`View frame ${idx + 1}: ${frame.categoryLabel}`}
              aria-current={isActive ? 'true' : undefined}
              className={`group relative px-2.5 py-3.5 text-left transition-colors sm:px-4 ${
                isActive ? 'bg-white' : 'hover:bg-white/60'
              }`}
            >
              {/* Active top Forest Green progress bar */}
              <span
                className={`absolute inset-x-0 top-0 h-[2.5px] transition-all duration-300 ${
                  isActive ? 'bg-forest' : 'bg-transparent group-hover:bg-forest/30'
                }`}
              />
              <span
                className={`block text-[10px] font-semibold uppercase tracking-[0.14em] tabular-nums-clean ${
                  isActive ? 'text-forest' : 'text-stone'
                }`}
              >
                0{idx + 1}
              </span>
              <span
                className={`mt-0.5 hidden truncate text-xs font-medium sm:block ${
                  isActive ? 'text-obsidian' : 'text-stone group-hover:text-obsidian'
                }`}
              >
                {frame.categoryLabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
