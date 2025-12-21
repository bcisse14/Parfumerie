const forms = require('@tailwindcss/forms')

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FAF7F2',
        ink: '#0B1220',
        brand: {
          900: '#0B1220',
          800: '#111C33',
          700: '#1B2A4A',
          600: '#25365F',
        },
        accent: {
          600: '#B68B2E',
          500: '#D1A94C',
          400: '#E4C57A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'ui-serif', 'Georgia', 'serif'],
        brand: ['Parisienne', 'cursive'],
      },
    },
  },
  plugins: [forms],
}
