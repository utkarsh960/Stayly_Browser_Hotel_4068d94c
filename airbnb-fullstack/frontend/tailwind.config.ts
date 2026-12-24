import type { Config } from 'tailwindcss';
import animate from 'tailwindcss-animate';

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: v('canvas'),
        surface: v('surface'),
        sunken: v('sunken'),
        ink: { DEFAULT: v('ink'), soft: v('soft'), mute: v('mute') },
        accent: { DEFAULT: v('accent'), dark: v('accent-dark'), soft: v('accent-soft') },
        sage: v('sage'),
        deep: '#14100D',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgb(0 0 0 / .04), 0 12px 32px -12px rgb(0 0 0 / .16)',
        lift: '0 28px 60px -24px rgb(0 0 0 / .45)',
        glow: '0 0 0 1px rgb(var(--accent) / .25), 0 12px 40px -8px rgb(var(--accent) / .45)',
      },
      keyframes: {
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(.6)' },
          '70%': { opacity: '1', transform: 'scale(1.08)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        marquee: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
        kenburns: { '0%': { transform: 'scale(1)' }, '100%': { transform: 'scale(1.14) translate(-1.5%, -1%)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        aurora: {
          '0%': { transform: 'translate3d(-8%,-4%,0) scale(1)' },
          '50%': { transform: 'translate3d(8%,6%,0) scale(1.25)' },
          '100%': { transform: 'translate3d(-8%,-4%,0) scale(1)' },
        },
        shimmer: { '0%': { backgroundPosition: '200% 0' }, '100%': { backgroundPosition: '-200% 0' } },
        confetti: {
          '0%': { transform: 'translate3d(0,-20px,0) rotate(0)', opacity: '1' },
          '100%': { transform: 'translate3d(var(--dx),110vh,0) rotate(720deg)', opacity: '0' },
        },
      },
      animation: {
        'pop-in': 'pop-in .6s cubic-bezier(.2,.8,.2,1) both',
        'fade-up': 'fade-up .7s cubic-bezier(.2,.8,.2,1) both',
        marquee: 'marquee 38s linear infinite',
        kenburns: 'kenburns 26s ease-in-out infinite alternate',
        float: 'float 6s ease-in-out infinite',
        aurora: 'aurora 18s ease-in-out infinite',
        shimmer: 'shimmer 2.4s linear infinite',
        confetti: 'confetti 3.2s cubic-bezier(.2,.6,.4,1) forwards',
      },
    },
  },
  plugins: [animate],
} satisfies Config;
