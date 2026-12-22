import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { categories } from '../data/categories';
import { useApp } from '../context/AppContext';
import { ArchitecturalImage } from './ArchitecturalImage';
import { Reveal } from './Reveal';

export const Categories: React.FC = () => {
  const { stats } = useApp();
  const categoryCounts = stats.categoryCounts;

  return (
    <section className="bg-linen py-24 lg:py-32">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
        {/* Section Header */}
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end mb-14">
          <div className="max-w-2xl">
            <p className="editorial-eyebrow text-forest mb-3">Curated Lifestyles</p>
            <h2 className="font-display text-3xl font-normal tracking-editorial text-obsidian sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
              Explore Properties by Lifestyle
            </h2>
          </div>
          <p className="max-w-md text-[15px] leading-relaxed text-stone">
            From serene coastal estates to full-floor architectural penthouses, browse residences
            tailored to how you live and gather.
          </p>
        </Reveal>

        {/* Image-Based Editorial Category Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat, idx) => {
            const count = categoryCounts[cat.title] || 0;
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.65,
                  delay: (idx % 3) * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <Link
                  to={`/properties?category=${encodeURIComponent(cat.title)}`}
                  className="group relative block aspect-[4/3] overflow-hidden rounded-sm bg-obsidian shadow-card"
                >
                  <ArchitecturalImage
                    src={cat.image}
                    alt={cat.title}
                    category={cat.title}
                    width={900}
                    height={675}
                    wrapperClassName="h-full w-full"
                    className="transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                  />

                  {/* Refined hover-responsive architectural scrim */}
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-obsidian/28 to-obsidian/10 transition-opacity duration-500 group-hover:from-obsidian/85 group-hover:via-obsidian/35"
                    aria-hidden="true"
                  />

                  {/* Top-Right Count Badge */}
                  <div className="absolute top-5 right-5 flex items-center gap-1.5 rounded-sm border border-white/30 bg-white/15 px-3 py-1 text-[11px] font-medium tracking-wider uppercase text-white backdrop-blur-md">
                    <span className="tabular-nums-clean">
                      {count.toLocaleString()} {count === 1 ? 'Residence' : 'Residences'}
                    </span>
                  </div>

                  {/* Bottom Editorial Title & Arrow */}
                  <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-4">
                    <div>
                      <h3 className="font-display text-2xl font-medium text-white">
                        {cat.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-white/80 max-w-[260px] transition-transform duration-500 group-hover:translate-y-0">
                        {cat.subtitle}
                      </p>
                    </div>

                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-white/35 bg-white/10 text-white backdrop-blur-sm transition-all duration-300 group-hover:border-white group-hover:bg-white group-hover:text-obsidian">
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.7} />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
