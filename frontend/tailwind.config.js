/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'primary-blue': '#5b7cfa',
        'primary-violet': '#9775fa',
        'dark-bg': '#e9ecef',
        'darker-bg': '#e0e4e8',
        'card-bg': '#f8f9fb',
        'light-text': '#495057',
        'accent-cyan': '#5b7cfa',
        'accent-purple': '#9775fa',
        'dark-navy': '#1a1f37',
        'space-dark': '#0d1326',
        'detail-blue': '#1e3a5f',
      }
    },
  },
  plugins: [],
};
