import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Star, Quote } from 'lucide-react';
import { testimonials } from '../data/testimonials';
import { ArchitecturalImage } from './ArchitecturalImage';
import { Reveal } from './Reveal';
import { LOCAL_PORTRAIT_FALLBACK } from '../utils/imageHelpers';

export const Testimonials: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const current = testimonials[activeIndex];

  const handlePrev = () => {
    setDirection(-1);
    setActiveIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setDirection(1);
    setActiveIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
  };

  return (
    <section className="bg-linen py-24 lg:py-32 border-t border-hairline">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
        {/* Header + Controls */}
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end mb-14">
          <div className="max-w-xl">
            <p className="editorial-eyebrow text-forest mb-3">Client Perspectives</p>
            <h2 className="font-display text-3xl font-normal tracking-editorial text-obsidian sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
              Stories That Feel Like Home.
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous testimonial"
              className="flex h-11 w-11 items-center justify-center rounded-sm border border-hairline bg-white text-obsidian transition-all duration-300 hover:border-forest hover:bg-forest hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.7} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next testimonial"
              className="flex h-11 w-11 items-center justify-center rounded-sm border border-hairline bg-white text-obsidian transition-all duration-300 hover:border-forest hover:bg-forest hover:text-white"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.7} />
            </button>
          </div>
        </Reveal>

        {/* Editorial Carousel Card */}
        <div className="relative overflow-hidden rounded-sm border border-hairline bg-white shadow-editorial">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={current.id}
              custom={direction}
              initial={{ opacity: 0, x: direction * 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -28 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12"
            >
              {/* Left Client Portrait */}
              <div className="lg:col-span-4 relative min-h-[280px] sm:min-h-[340px] lg:min-h-[420px]">
                <ArchitecturalImage
                  src={current.image}
                  alt={current.clientName}
                  fallbackSrc={LOCAL_PORTRAIT_FALLBACK}
                  width={600}
                  height={720}
                  priority
                  wrapperClassName="h-full w-full"
                  className="object-top"
                />
              </div>

              {/* Right Testimonial Narrative */}
              <div className="lg:col-span-8 flex flex-col justify-between p-8 sm:p-10 lg:p-14">
                <div>
                  <div className="flex items-center justify-between gap-4 mb-6">
                    {/* Star Rating */}
                    <div
                      className="flex items-center gap-1"
                      aria-label={`${current.rating} out of 5 stars`}
                    >
                      {Array.from({ length: current.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="h-4 w-4 text-forest fill-forest"
                          strokeWidth={1.5}
                        />
                      ))}
                    </div>
                    <Quote className="h-8 w-8 text-linen fill-linen" />
                  </div>

                  <blockquote className="font-display text-xl font-normal leading-[1.55] text-obsidian sm:text-2xl lg:text-[1.7rem]">
                    &ldquo;{current.quote}&rdquo;
                  </blockquote>
                </div>

                <div className="mt-10 flex flex-col justify-between gap-4 border-t border-hairline pt-6 sm:flex-row sm:items-end">
                  <div>
                    <p className="font-display text-lg font-medium text-obsidian">
                      {current.clientName}
                    </p>
                    <p className="text-xs text-stone mt-0.5">{current.clientRole}</p>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-forest font-medium">
                      Property Purchased
                    </p>
                    <p className="text-sm font-medium text-obsidian mt-0.5">
                      {current.propertyPurchased}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Carousel Indicators */}
        <div className="mt-7 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {testimonials.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setDirection(idx > activeIndex ? 1 : -1);
                  setActiveIndex(idx);
                }}
                aria-label={`Read review by ${item.clientName}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === activeIndex ? 'w-10 bg-forest' : 'w-3 bg-obsidian/20 hover:bg-obsidian/40'
                }`}
              />
            ))}
          </div>

          <span className="text-xs font-medium text-stone tabular-nums-clean">
            0{activeIndex + 1} / 0{testimonials.length}
          </span>
        </div>
      </div>
    </section>
  );
};
