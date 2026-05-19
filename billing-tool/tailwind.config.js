/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        display: ['"Syne"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        ink: {
          DEFAULT: '#0a0a0f',
          soft:    '#12121a',
          card:    '#17171f',
          border:  '#1e1e2a',
          muted:   '#2a2a3a',
        },
        volt: {
          50:  '#f5ffe0',
          100: '#e8ffc0',
          200: '#d4ff80',
          300: '#baff40',
          400: '#a3f520',
          500: '#84d900',
          600: '#63a800',
          700: '#4a7d00',
          800: '#386200',
          900: '#254000',
        },
        rose: '#ff4d6d',
        sapphire: '#4d79ff',
        amber: '#ffb020',
      },
      animation: {
        'in':        'fadeSlide .35s ease both',
        'in-slow':   'fadeSlide .6s ease both',
        'pop':       'pop .25s cubic-bezier(.34,1.56,.64,1) both',
        'shimmer':   'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeSlide: { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        pop:       { from: { opacity: 0, transform: 'scale(.92)' },       to: { opacity: 1, transform: 'scale(1)' } },
        shimmer:   { from: { backgroundPosition: '-200% 0' }, to: { backgroundPosition: '200% 0' } },
      },
    },
  },
  plugins: [],
}
