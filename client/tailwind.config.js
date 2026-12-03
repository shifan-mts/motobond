/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#F0F4F9',
          100: '#E1E8F1',
          200: '#C3D1E3',
          300: '#9BB0CB',
          400: '#6F89AC',
          500: '#4A678C',
          600: '#33506F',
          700: '#243D58',
          800: '#16304A',
          900: '#0B1F3A',
          950: '#071628',
        },
        accent: {
          50: '#FFF4ED',
          100: '#FFE6D5',
          200: '#FEC89F',
          300: '#FDA469',
          400: '#FB7F3B',
          500: '#F97316',
          600: '#EA5A05',
          700: '#C24506',
        },
        surface: {
          DEFAULT: '#F8FAFC',
          card: '#FFFFFF',
          border: '#E2E8F0',
          sunken: '#F1F5F9',
        },
        ink: {
          DEFAULT: '#0F172A',
          muted: '#64748B',
          soft: '#94A3B8',
        },
        success: '#16A34A',
        warning: '#D97706',
        danger: '#DC2626',
        info: '#2563EB',
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        card: '12px',
        input: '8px',
      },
      boxShadow: {
        card: '0 1px 2px 0 rgb(15 23 42 / 0.04), 0 1px 3px 0 rgb(15 23 42 / 0.06)',
        lift: '0 12px 30px -12px rgb(11 31 58 / 0.25)',
        pop: '0 18px 50px -12px rgb(11 31 58 / 0.35)',
      },
      backgroundImage: {
        'grid-soft':
          'linear-gradient(to right, rgb(148 163 184 / 0.12) 1px, transparent 1px), linear-gradient(to bottom, rgb(148 163 184 / 0.12) 1px, transparent 1px)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
      },
      animation: {
        'fade-in': 'fade-in 240ms ease-out both',
        'pulse-soft': 'pulse-soft 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
