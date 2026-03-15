/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        twitter: {
          blue: '#1d9bf0',
          dark: '#15202b',
          darker: '#0d1117',
          border: '#2f3336',
          text: '#e7e9ea',
          secondary: '#71767b',
          hover: '#1e2732',
        },
      },
    },
  },
  plugins: [],
};
