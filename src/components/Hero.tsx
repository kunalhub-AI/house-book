import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowDownRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { HERO_IMAGE } from '../data/properties';
import { resolvePublicPath } from '../utils/imageHelpers';
import { useApp } from '../context/AppContext';
import { SearchPanel } from './SearchPanel';

gsap.registerPlugin(ScrollTrigger);

export const Hero: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const bgImgRef = useRef<HTMLImageElement>(null);
  const { propertyOfTheWeek: featured, stats, isBackendConnected } = useApp();

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!bgImgRef.current || !sectionRef.current) return;

      // Subtle architectural reveal scale
      gsap.fromTo(
        bgImgRef.current,
        { scale: 1.09 },
        {
          scale: 1.01,
          duration: 1.8,
          ease: 'power3.out',
        }
      );

      // Gentle scroll-linked vertical parallax
      gsap.to(bgImgRef.current, {
        yPercent: 10,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.7,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleDiscoverScroll = () => {
    const el = document.getElementById('featured-properties');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="relative bg-alabaster">
      <section
        ref={sectionRef}
        className="relative flex min-h-[86vh] lg:min-h-[92vh] w-full items-center overflow-hidden bg-obsidian"
      >
        {/* Full-Width Architectural Villa Photograph */}
        <div className="absolute inset-0 overflow-hidden">
          <img
            ref={bgImgRef}
            src={resolvePublicPath(HERO_IMAGE)}
            alt="Contemporary sunlit luxury villa with architectural glass facade and reflection pool"
            width={2000}
            height={1200}
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={(e) => {
              const target = e.currentTarget;
              const fallback = resolvePublicPath('/images/fallbacks/villa.jpg');
              if (!target.src.endsWith('/images/fallbacks/villa.jpg')) {
                target.src = fallback;
              }
            }}
            className="h-full w-full object-cover object-center will-change-transform"
          />
          {/* Refined atmospheric scrims: top for navbar legibility, left/bottom for editorial headline */}
          <div
            className="absolute inset-0 bg-gradient-to-b from-obsidian/55 via-obsidian/20 to-obsidian/65"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-obsidian/65 via-obsidian/28 to-transparent"
            aria-hidden="true"
          />
        </div>

        {/* Hero Foreground Content */}
        <div className="relative z-10 mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-10 pt-28 pb-32 lg:pt-32 lg:pb-36">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            {/* Left Editorial Headline Block */}
            <div className="lg:col-span-7 xl:col-span-7">
              {/* Dynamic Real-Time New Properties Indicator */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="mb-6"
              >
                <Link
                  to="/properties?onlyNew=true"
                  className="inline-flex items-center gap-2.5 rounded-sm border border-white/25 bg-white/12 px-3.5 py-1.5 backdrop-blur-md transition-colors hover:bg-white/20"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                  </span>
                  <span className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-white/95 tabular-nums-clean">
                    {isBackendConnected
                      ? `${stats.newPropertiesCount.toLocaleString()} New Properties · ${stats.totalListings.toLocaleString()} Live in Database`
                      : 'Connecting to Real-Time Property Database...'}
                  </span>
                </Link>
              </motion.div>

              {/* Main Editorial Headline */}
              <motion.h1
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="font-display text-[2.65rem] leading-[1.06] font-light tracking-[-0.03em] text-white sm:text-[3.65rem] lg:text-[4.4rem] xl:text-[4.75rem]"
              >
                Discover a Place
                <br />
                <span className="font-medium">You&apos;ll Love to Call Home.</span>
              </motion.h1>

              {/* Supporting Copy */}
              <motion.p
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="mt-6 max-w-xl text-base leading-relaxed text-white/85 sm:text-[17px]"
              >
                Explore extraordinary properties, discover beautiful neighbourhoods and find
                a home that perfectly matches your lifestyle.
              </motion.p>

              {/* CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="mt-9 flex flex-wrap items-center gap-4"
              >
                <Link
                  to="/properties"
                  className="group inline-flex items-center gap-3 rounded-sm bg-forest px-7 py-4 text-sm font-medium tracking-[0.01em] text-white transition-all duration-300 hover:bg-forest-dark hover:shadow-lg"
                >
                  <span>Explore Properties</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    strokeWidth={1.8}
                  />
                </Link>

                <button
                  type="button"
                  onClick={handleDiscoverScroll}
                  className="group inline-flex items-center gap-2.5 rounded-sm border border-white/40 bg-white/10 px-7 py-4 text-sm font-medium text-white backdrop-blur-md transition-all duration-300 hover:bg-white hover:text-obsidian"
                >
                  <span>Discover More</span>
                  <ArrowDownRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                    strokeWidth={1.7}
                  />
                </button>
              </motion.div>
            </div>

            {/* Right Subtle Floating Architectural Elements */}
            <div className="hidden lg:flex lg:col-span-5 flex-col items-end gap-4 pb-2">
              {/* Happy Homeowners Floating Indicator */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: [0, -6, 0] }}
                transition={{
                  opacity: { duration: 0.8, delay: 0.5 },
                  y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 },
                }}
                className="flex items-center gap-3.5 rounded-sm border border-white/25 bg-white/92 px-4 py-3 shadow-panel backdrop-blur-md"
              >
                <div className="flex -space-x-2">
                  {[
                    '/images/clients/client-1.jpg',
                    '/images/clients/client-2.jpg',
                    '/images/clients/client-3.jpg',
                  ].map((avatar, i) => (
                    <img
                      key={i}
                      src={resolvePublicPath(avatar)}
                      alt="ESTATELY homeowner"
                      width={32}
                      height={32}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const target = e.currentTarget;
                        const fallback = resolvePublicPath('/images/fallbacks/portrait.jpg');
                        if (!target.src.endsWith('/images/fallbacks/portrait.jpg')) {
                          target.src = fallback;
                        }
                      }}
                      className="h-8 w-8 rounded-full border-2 border-white object-cover"
                    />
                  ))}
                </div>
                <div>
                  <p className="font-display text-sm font-semibold text-obsidian leading-tight tabular-nums-clean">
                    1,800+ Happy Homeowners
                  </p>
                  <p className="flex items-center gap-1 text-[11.5px] text-stone mt-0.5">
                    <CheckCircle2 className="h-3 w-3 text-forest" />
                    <span>4.98 / 5.0 Client Advisory Rating</span>
                  </p>
                </div>
              </motion.div>

              {/* Featured Property Floating Badge */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: [0, 6, 0] }}
                transition={{
                  opacity: { duration: 0.85, delay: 0.65 },
                  y: { duration: 6.4, repeat: Infinity, ease: 'easeInOut', delay: 1.1 },
                }}
                className="w-full max-w-[330px]"
              >
                <Link
                  to={`/properties/${featured.id}`}
                  className="group block rounded-sm border border-white/25 bg-white/95 p-4 shadow-panel backdrop-blur-md transition-all duration-300 hover:bg-white"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.15em] text-forest">
                      <Sparkles className="h-3 w-3" />
                      <span>Featured Residence</span>
                    </span>
                    <span className="text-[11px] font-medium text-stone">
                      {featured.location}
                    </span>
                  </div>
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <p className="font-display text-base font-medium text-obsidian group-hover:text-forest transition-colors">
                        {featured.title}
                      </p>
                      <p className="text-xs text-stone mt-0.5 tabular-nums-clean">
                        {featured.bedrooms} Beds · {featured.bathrooms} Baths ·{' '}
                        {featured.areaSqFt.toLocaleString()} sq ft
                      </p>
                    </div>
                    <span className="font-display text-sm font-semibold text-obsidian tabular-nums-clean shrink-0">
                      {featured.priceFormatted}
                    </span>
                  </div>
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping Architectural Property Search Panel */}
      <SearchPanel />
    </div>
  );
};
