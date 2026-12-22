import React from 'react';
import { motion } from 'framer-motion';
import { Phone, Mail, ArrowUpRight } from 'lucide-react';
import { agents } from '../data/agents';
import { useApp } from '../context/AppContext';
import { ArchitecturalImage } from './ArchitecturalImage';
import { Reveal } from './Reveal';
import { LOCAL_PORTRAIT_FALLBACK } from '../utils/imageHelpers';

interface AgentsProps {
  compactHeader?: boolean;
}

export const Agents: React.FC<AgentsProps> = ({ compactHeader = false }) => {
  const { openAgentProfile } = useApp();

  return (
    <section className="bg-alabaster py-24 lg:py-32 border-t border-hairline">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end mb-14">
          <div className="max-w-2xl">
            <p className="editorial-eyebrow text-forest mb-3">Private Advisory Team</p>
            <h2 className="font-display text-3xl font-normal tracking-editorial text-obsidian sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
              {compactHeader ? 'Meet Our Senior Advisors' : 'Meet Our Agents'}
            </h2>
          </div>
          <p className="max-w-md text-[15px] leading-relaxed text-stone">
            Dedicated real estate specialists pairing architectural fluency with decades of
            trusted negotiation across America’s finest enclaves.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {agents.map((agent, idx) => (
            <motion.article
              key={agent.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{
                duration: 0.65,
                delay: idx * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group flex flex-col overflow-hidden rounded-sm border border-hairline bg-white shadow-card transition-all duration-500 hover:-translate-y-1 hover:shadow-card-hover"
            >
              {/* Agent Portrait */}
              <button
                type="button"
                onClick={() => openAgentProfile(agent)}
                className="relative block aspect-[4/5] w-full overflow-hidden text-left focus:outline-none"
                aria-label={`View profile of ${agent.name}`}
              >
                <ArchitecturalImage
                  src={agent.image}
                  alt={`${agent.name} — ${agent.designation}`}
                  fallbackSrc={LOCAL_PORTRAIT_FALLBACK}
                  width={700}
                  height={770}
                  wrapperClassName="h-full w-full"
                  className="object-top transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute bottom-3 left-3 rounded-sm bg-white/92 px-2.5 py-1 text-[11px] font-medium text-obsidian backdrop-blur-sm">
                  {agent.experience}
                </div>
              </button>

              {/* Agent Info */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="font-display text-xl font-medium text-obsidian">
                    {agent.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-stone">
                    {agent.designation}
                  </p>

                  <div className="mt-4 space-y-2 border-t border-hairline pt-4 text-xs text-stone">
                    <a
                      href={`tel:${agent.phone}`}
                      className="flex items-center gap-2 transition-colors hover:text-forest tabular-nums-clean"
                    >
                      <Phone className="h-3.5 w-3.5 text-forest shrink-0" strokeWidth={1.6} />
                      <span>{agent.phone}</span>
                    </a>
                    <a
                      href={`mailto:${agent.email}`}
                      className="flex items-center gap-2 transition-colors hover:text-forest truncate"
                    >
                      <Mail className="h-3.5 w-3.5 text-forest shrink-0" strokeWidth={1.6} />
                      <span className="truncate">{agent.email}</span>
                    </a>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openAgentProfile(agent)}
                  className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-sm border border-hairline bg-alabaster py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-obsidian transition-all duration-300 hover:border-forest hover:bg-forest hover:text-white"
                >
                  <span>View Profile</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.7} />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};
