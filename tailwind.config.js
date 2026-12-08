/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './public/index.html',
    './public/js/**/*.js',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Outfit', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      colors: {
        brandgold: '#D4AF37',
        brandgolddark: '#8A6614',
        brandchocolate: '#3D1F16',
        brandblack: '#1A120E',
        brandwhite: '#FFFFFF',
        brandcream: '#FBF8F3',
        brandkraft: '#F9F0E1',
        brandgray: '#F4F0EA',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};
