import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useInView } from 'framer-motion';
import { useApp } from '../context/AppContext';

const AnimatedNumber: React.FC<{ target: number; suffix?: string; active: boolean }> = ({
  target,
  suffix = '',
  active,
}) => {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!active) return;

    let rafId = 0;
    const duration = 1100;
    const startValue = display;
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplay(Math.round(startValue + (target - startValue) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, target]);

  return (
    <span className="tabular-nums-clean">
      {display.toLocaleString()}
      {suffix}
    </span>
  );
};

export const Statistics: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const { stats, isBackendConnected } = useApp();

  const staticStats = [
    {
      value: 1800,
      suffix: '+',
      label: 'Happy Clients',
      detail: 'Families & collectors advised',
    },
    {
      value: 350,
      suffix: '+',
      label: 'Expert Agents',
      detail: 'Regional market specialists',
    },
    {
      value: 15,
      suffix: '+',
      label: 'Years of Experience',
      detail: 'Trusted private real estate counsel',
    },
  ];

  return (
    <section
      ref={ref}
      className="bg-white py-20 lg:py-24 border-y border-hairline"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-2 gap-y-10 gap-x-6 lg:grid-cols-4 lg:divide-x lg:divide-hairline">
          {/* Dynamic NEW PROPERTIES Counter from Connected Real-Time Database */}
          <Link
            to="/properties?onlyNew=true"
            className="group flex flex-col focus:outline-none"
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 rounded-sm bg-forest px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
                NEW PROPERTIES
              </span>
            </div>
            <p className="mt-1 font-display text-4xl font-light tracking-editorial text-obsidian sm:text-5xl group-hover:text-forest transition-colors">
              <AnimatedNumber target={stats.newPropertiesCount} active={inView} />
            </p>
            <p className="mt-3 font-display text-base font-medium text-forest">
              {stats.newPropertiesCount.toLocaleString()} New{' '}
              {stats.newPropertiesCount === 1 ? 'Property' : 'Properties'}
            </p>
            <p className="mt-1 text-xs text-stone">
              {isBackendConnected
                ? `Added in last ${stats.newWindowDays} days · ${stats.totalListings.toLocaleString()} in database`
                : 'Connecting to live property database...'}
            </p>
          </Link>

          {staticStats.map((stat) => (
            <div key={stat.label} className="lg:pl-10 flex flex-col justify-end">
              <p className="font-display text-4xl font-light tracking-editorial text-obsidian sm:text-5xl">
                <AnimatedNumber
                  target={stat.value}
                  suffix={stat.suffix}
                  active={inView}
                />
              </p>
              <p className="mt-3 font-display text-base font-medium text-forest">
                {stat.label}
              </p>
              <p className="mt-1 text-xs text-stone">{stat.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
