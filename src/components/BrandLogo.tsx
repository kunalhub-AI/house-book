import React from 'react';

interface BrandLogoProps {
  inverted?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  inverted = false,
  className = '',
}) => {
  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Minimal architectural monolith & roofline mark */}
        <rect
          x="2"
          y="2"
          width="28"
          height="28"
          stroke={inverted ? '#FFFFFF' : '#315C49'}
          strokeWidth="1.4"
        />
        <path
          d="M8 24V13.5L16 8L24 13.5V24"
          stroke={inverted ? '#FFFFFF' : '#20211F'}
          strokeWidth="1.5"
          strokeLinecap="square"
        />
        <path
          d="M16 14.5V24"
          stroke={inverted ? '#FFFFFF' : '#315C49'}
          strokeWidth="1.5"
        />
        <path
          d="M11.5 18.5H20.5"
          stroke={inverted ? '#FFFFFF' : '#315C49'}
          strokeWidth="1.4"
        />
      </svg>
      <span
        className={`font-display text-[17px] font-semibold tracking-[0.26em] leading-none transition-colors duration-300 ${
          inverted ? 'text-white' : 'text-obsidian'
        }`}
      >
        ESTATELY
      </span>
    </span>
  );
};
