import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Award } from 'lucide-react';
import { ArchitecturalImage } from '../components/ArchitecturalImage';
import { Statistics } from '../components/Statistics';
import { WhyChooseUs } from '../components/WhyChooseUs';
import { Agents } from '../components/Agents';
import { CtaSection } from '../components/CtaSection';
import { Reveal } from '../components/Reveal';

const pressQuotes = [
  {
    source: 'Architectural Digest',
    note: 'Named Best Digital Curatorial Platform for Modernist Estates',
  },
  {
    source: 'Wallpaper* Magazine',
    note: 'Redefining how design-led homes are discovered and acquired',
  },
  {
    source: 'Financial Times — How To Spend It',
    note: 'A calm, transparent alternative to traditional luxury brokerage',
  },
];

export const AboutPage: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="bg-alabaster pt-28 lg:pt-32"
    >
      {/* Editorial Header */}
      <section className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10 pb-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="editorial-eyebrow text-forest mb-4">About ESTATELY</p>
            <h1 className="font-display text-4xl font-normal tracking-editorial text-obsidian sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
              Curating Architectural Distinction Since 2011.
            </h1>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-[1.8] text-stone">
              ESTATELY was founded on a simple conviction: great architecture transforms how
              people live, gather, and feel. We represent residences of genuine spatial craft,
              pairing editorial storytelling with transparent private advisory.
            </p>
          </div>
        </div>

        {/* Full-Width Architectural Spread */}
        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="relative lg:col-span-8 aspect-[16/10] overflow-hidden rounded-sm shadow-editorial">
            <ArchitecturalImage
              src="/images/cta.jpg"
              alt="ESTATELY curated modern residence interior"
              category="Independent Houses"
              width={1600}
              height={1000}
              wrapperClassName="h-full w-full"
              priority
            />
          </div>
          <div className="lg:col-span-4 flex flex-col justify-between gap-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm shadow-card">
              <ArchitecturalImage
                src="/images/interiors/interior-04.jpg"
                alt="Sunlit architectural courtyard"
                category="Luxury Villas"
                width={1000}
                height={750}
                priority
                wrapperClassName="h-full w-full"
              />
            </div>
            <div className="rounded-sm border border-hairline bg-white p-6">
              <p className="editorial-eyebrow text-forest mb-2">Our Ethos</p>
              <p className="font-display text-lg font-medium text-obsidian leading-snug">
                &ldquo;We never chase volume. Every residence we represent earns its place
                through light, proportion, and honest materials.&rdquo;
              </p>
              <p className="mt-3 text-xs text-stone">— Eleanor Vance, Managing Partner</p>
            </div>
          </div>
        </div>
      </section>

      {/* Brand Philosophy Split */}
      <section className="border-t border-hairline bg-linen py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <p className="editorial-eyebrow text-forest mb-3">Our Philosophy</p>
              <h2 className="font-display text-3xl font-normal tracking-editorial text-obsidian sm:text-4xl">
                Architecture First. Discretion Always.
              </h2>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-7 space-y-5 text-[15.5px] leading-[1.8] text-stone">
              <p>
                Traditional real estate platforms overwhelm buyers with thousands of
                indistinguishable listings. At ESTATELY, our architectural specialists vet
                every property in person—evaluating natural light orientation, material
                provenance, neighborhood calm, and long-term structural value.
              </p>
              <p>
                Whether guiding a family toward a coastal sanctuary in Santa Barbara, advising
                on a Tribeca sky penthouse, or sourcing an off-market commercial atelier, our
                advisors provide clear data, unhurried private tours, and seamless transaction
                stewardship from initial inquiry to key handover.
              </p>

              <div className="pt-4">
                <Link
                  to="/properties"
                  className="group inline-flex items-center gap-2.5 rounded-sm bg-forest px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-forest-dark"
                >
                  <span>Explore Our Portfolio</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </Reveal>
          </div>

          {/* Recognition Strip */}
          <div className="mt-16 grid grid-cols-1 gap-5 border-t border-hairline pt-12 md:grid-cols-3">
            {pressQuotes.map((item) => (
              <div
                key={item.source}
                className="rounded-sm border border-hairline bg-alabaster p-6"
              >
                <div className="flex items-center gap-2 text-forest mb-2">
                  <Award className="h-4 w-4" strokeWidth={1.6} />
                  <span className="text-xs font-semibold uppercase tracking-[0.13em]">
                    {item.source}
                  </span>
                </div>
                <p className="text-sm text-obsidian/85 leading-relaxed">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Statistics />
      <WhyChooseUs />
      <Agents compactHeader />
      <CtaSection />
    </motion.div>
  );
};
