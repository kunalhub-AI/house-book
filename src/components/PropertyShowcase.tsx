import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MapPin, BedDouble, Bath, Maximize2, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ArchitecturalImage } from './ArchitecturalImage';
import { Reveal } from './Reveal';

gsap.registerPlugin(ScrollTrigger);

export const PropertyShowcase: React.FC = () => {
  const { propertyOfTheWeek: property } = useApp();
  const containerRef = useRef<HTMLElement>(null);
  const mediaFrameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!mediaFrameRef.current || !containerRef.current) return;

      gsap.fromTo(
        mediaFrameRef.current,
        { clipPath: 'inset(6% 0% 6% 0%)', scale: 1.04 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          duration: 1.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 76%',
            once: true,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="bg-alabaster py-24 lg:py-32 border-y border-hairline"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
          {/* Left: Asymmetric Large Architectural Photograph */}
          <div className="lg:col-span-7">
            <div className="relative">
              <div
                ref={mediaFrameRef}
                className="relative aspect-[4/3] sm:aspect-[16/11] overflow-hidden rounded-sm shadow-editorial"
              >
                <ArchitecturalImage
                  src={property.image}
                  alt={property.title}
                  category={property.category}
                  width={1400}
                  height={960}
                  wrapperClassName="h-full w-full"
                />
              </div>

              {/* Architectural Caption Strip */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3.5 text-xs text-stone">
                <span className="font-medium text-obsidian">{property.title}</span>
                <span>
                  {property.neighborhood} · Completed {property.yearBuilt}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Editorial Narrative Column */}
          <Reveal delay={0.1} className="lg:col-span-5">
            <div className="inline-flex items-center gap-3 mb-5">
              <span className="h-px w-8 bg-forest" aria-hidden="true" />
              <span className="editorial-eyebrow text-forest">Property of the Week</span>
            </div>

            <h2 className="font-display text-3xl font-normal tracking-editorial text-obsidian sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
              Where Architecture Meets Exceptional Living.
            </h2>

            <p className="mt-6 text-[15.5px] leading-[1.75] text-stone">
              {property.description}
            </p>

            {/* Location + Price Row */}
            <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-hairline pt-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-stone">
                  Location
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-obsidian">
                  <MapPin className="h-3.5 w-3.5 text-forest" strokeWidth={1.7} />
                  <span>
                    {property.neighborhood}, {property.location}
                  </span>
                </p>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-[11px] uppercase tracking-[0.14em] text-stone">
                  Offering Price
                </p>
                <p className="mt-1 font-display text-2xl font-semibold text-obsidian tabular-nums-clean">
                  {property.priceFormatted}
                </p>
              </div>
            </div>

            {/* Architectural Specs Trio */}
            <div className="mt-6 grid grid-cols-3 gap-4 rounded-sm border border-hairline bg-white p-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs text-stone">
                  <BedDouble className="h-3.5 w-3.5 text-forest" strokeWidth={1.6} />
                  <span>Bedrooms</span>
                </div>
                <p className="mt-1 font-display text-lg font-medium text-obsidian tabular-nums-clean">
                  {property.bedrooms}
                </p>
              </div>

              <div className="border-l border-hairline pl-4">
                <div className="flex items-center gap-1.5 text-xs text-stone">
                  <Bath className="h-3.5 w-3.5 text-forest" strokeWidth={1.6} />
                  <span>Bathrooms</span>
                </div>
                <p className="mt-1 font-display text-lg font-medium text-obsidian tabular-nums-clean">
                  {property.bathrooms}
                </p>
              </div>

              <div className="border-l border-hairline pl-4">
                <div className="flex items-center gap-1.5 text-xs text-stone">
                  <Maximize2 className="h-3.5 w-3.5 text-forest" strokeWidth={1.6} />
                  <span>Living Area</span>
                </div>
                <p className="mt-1 font-display text-lg font-medium text-obsidian tabular-nums-clean">
                  {property.areaSqFt.toLocaleString()} <span className="text-xs font-normal text-stone">sq ft</span>
                </p>
              </div>
            </div>

            {/* CTA */}
            <div className="mt-8">
              <Link
                to={`/properties/${property.id}`}
                className="group inline-flex items-center gap-3 rounded-sm bg-forest px-7 py-4 text-sm font-medium text-white transition-all duration-300 hover:bg-forest-dark hover:shadow-md"
              >
                <span>Explore This Property</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.8}
                />
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
