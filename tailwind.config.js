/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './public/index.html',
    './public/js/**/*.js',
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        espresso: '#241916',
        espressosoft: '#2E201C',
        cream: '#F4EFE6',
        champagne: '#C8B9A6',
        burgundy: '#6B1D24',
        burgundyhover: '#7F232B',
        cocoa: '#5A3926',
        kraft: '#B8936A',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};
