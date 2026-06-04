/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
      },
      colors: {
        emerald: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#2D6A4F',
          700: '#235A42',
          800: '#194A35',
          900: '#103525',
          950: '#061D13',
        },
        relife: {
          primary: '#2D6A4F',
          secondary: '#40916C',
          accent: '#1B4332',
          bg: '#Fafafa',
          border: '#E5E7EB',
        },
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
      boxShadow: {
        soft: '0 10px 25px rgba(2, 6, 23, 0.08)',
        lift: '0 16px 40px rgba(2, 6, 23, 0.14)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
        fadeIn: {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 },
        },
        ripple: {
          '0%': { transform: 'scale(0)', opacity: 0.35 },
          '100%': { transform: 'scale(2.25)', opacity: 0 },
        },
      },
      animation: {
        shimmer: 'shimmer 1.4s ease-in-out infinite',
        fadeIn: 'fadeIn 220ms ease-out',
        slideUp: 'slideUp 260ms ease-out',
        ripple: 'ripple 650ms ease-out',
      },
    },
  },
  plugins: [],
};

