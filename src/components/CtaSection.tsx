import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CTA_IMAGE } from '../data/properties';
import { resolvePublicPath } from '../utils/imageHelpers';
import { Reveal } from './Reveal';

export const CtaSection: React.FC = () => {
  return (
    <section className="relative overflow-hidden py-24 lg:py-32">
      {/* Bright Architectural Background with Subtle Light Alabaster Overlay */}
      <div className="absolute inset-0">
        <img
          src={resolvePublicPath(CTA_IMAGE)}
          alt="Sunlit modern architectural residence"
          width={2000}
          height={1200}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(e) => {
            const target = e.currentTarget;
            const fallback = resolvePublicPath('/images/fallbacks/house.jpg');
            if (!target.src.endsWith('/images/fallbacks/house.jpg')) {
              target.src = fallback;
            }
          }}
          className="h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-alabaster/84 backdrop-blur-[1px]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-alabaster/95 via-alabaster/78 to-alabaster/65"
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="editorial-eyebrow text-forest mb-4">Begin Your Next Chapter</p>
          <h2 className="font-display text-3xl font-normal tracking-editorial text-obsidian sm:text-4xl lg:text-[3rem] lg:leading-[1.1]">
            Your Dream Property Is Just One Step Away.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-stone sm:text-[17px]">
            Let us help you discover the perfect place to begin your next chapter.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/properties"
              className="group inline-flex items-center gap-2.5 rounded-sm bg-forest px-7 py-4 text-sm font-medium text-white transition-all duration-300 hover:bg-forest-dark hover:shadow-md"
            >
              <span>Explore Properties</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.8}
              />
            </Link>

            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-sm border border-obsidian/25 bg-white/90 px-7 py-4 text-sm font-medium text-obsidian transition-all duration-300 hover:border-obsidian hover:bg-white"
            >
              <span>Contact Our Team</span>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
