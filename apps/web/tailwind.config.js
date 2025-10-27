/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./public/index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        pink: {
          200: "#ffc1e3",
          300: "#ff8acb",
          400: "#ff51b2",
          500: "#ff1f99",
        },
        black: "#0a0a0a",
      },
    },
  },
  plugins: [],
};
