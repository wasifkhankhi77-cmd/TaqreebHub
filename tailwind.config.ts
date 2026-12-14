import type { Config } from 'tailwindcss';

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    container: { center: true, padding: '1.25rem', screens: { '2xl': '1280px' } },
    extend: {
      colors: {
        cream: v('cream'),
        blush: v('blush'),
        sand: v('sand'),
        card: v('card'),
        ink: v('ink'),
        muted: v('muted'),
        mauve: { DEFAULT: v('mauve'), deep: v('mauve-deep') },
        line: 'rgb(var(--line) / var(--line-alpha))',
        success: v('success'),
        warning: v('warning'),
        danger: v('danger'),
      },
      fontFamily: {
        serif: ['var(--font-fraunces)', 'Georgia', 'serif'],
        sans: ['var(--font-dm-sans)', 'system-ui', 'sans-serif'],
        urdu: ['var(--font-urdu)', 'serif'],
      },
      borderRadius: { '4xl': '28px' },
      boxShadow: {
        soft: '0 10px 30px -12px rgba(70,45,50,.18)',
        lift: '0 24px 50px -20px rgba(70,45,50,.28)',
      },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-14px)' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
      },
      animation: { float: 'float 9s ease-in-out infinite', shimmer: 'shimmer 1.6s infinite' },
    },
  },
  plugins: [],
};

export default config;
