/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        alabaster: '#FAFAF8',
        linen: '#F1F0EB',
        obsidian: '#20211F',
        stone: '#777873',
        forest: {
          DEFAULT: '#315C49',
          dark: '#254738',
          light: '#3E735B',
          muted: '#EBF1EE',
        },
        hairline: '#E8E8E3',
      },
      fontFamily: {
        display: ['"Manrope"', 'system-ui', '-apple-system', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        editorial: '0 10px 40px -12px rgba(32, 33, 31, 0.08)',
        card: '0 4px 24px -6px rgba(32, 33, 31, 0.06)',
        'card-hover': '0 22px 48px -14px rgba(32, 33, 31, 0.13)',
        panel: '0 24px 64px -16px rgba(32, 33, 31, 0.14)',
      },
      letterSpacing: {
        editorial: '-0.03em',
        eyebrow: '0.16em',
      },
    },
  },
  plugins: [],
};
