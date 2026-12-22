import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Compass, Scale, Sparkles } from 'lucide-react';
import { Reveal } from './Reveal';

const features = [
  {
    number: '01',
    title: 'Verified Properties',
    description:
      'Discover carefully verified property listings inspected for architectural pedigree, legal clarity, and authentic photography.',
    icon: ShieldCheck,
  },
  {
    number: '02',
    title: 'Expert Guidance',
    description:
      'Get assistance from experienced real estate professionals who combine deep neighborhood knowledge with calm advisory.',
    icon: Compass,
  },
  {
    number: '03',
    title: 'Transparent Pricing',
    description:
      'Enjoy clear property information and transparent pricing with thorough comparative market context and zero hidden fees.',
    icon: Scale,
  },
  {
    number: '04',
    title: 'Personalized Experience',
    description:
      'Find properties that match your requirements through private viewings, tailored shortlists, and attentive closing support.',
    icon: Sparkles,
  },
];

export const WhyChooseUs: React.FC = () => {
  return (
    <section className="bg-white py-24 lg:py-32">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
        <Reveal className="max-w-2xl mb-16">
          <p className="editorial-eyebrow text-forest mb-3">The ESTATELY Standard</p>
          <h2 className="font-display text-3xl font-normal tracking-editorial text-obsidian sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
            Why Discerning Buyers &amp; Sellers Choose ESTATELY.
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.65,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group flex flex-col justify-between rounded-sm border border-hairline bg-alabaster p-7 transition-all duration-400 hover:border-forest/40 hover:bg-white hover:shadow-card"
              >
                <div>
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex h-12 w-12 items-center justify-center rounded-sm border border-hairline bg-white text-forest transition-colors duration-300 group-hover:border-forest group-hover:bg-forest group-hover:text-white">
                      <Icon className="h-5 w-5" strokeWidth={1.5} />
                    </div>
                    <span className="font-display text-xs font-medium tracking-widest text-stone/70">
                      {item.number}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-medium text-obsidian">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-stone">
                    {item.description}
                  </p>
                </div>

                <div className="mt-8 h-px w-8 bg-hairline transition-all duration-500 group-hover:w-16 group-hover:bg-forest" />
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
