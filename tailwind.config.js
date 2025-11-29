/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'thirsti-primary': '#FF6B6B',
        'thirsti-secondary': '#4ECDC4',
        'thirsti-dark': '#2D3436',
        'thirsti-light': '#F7F9FC',
      }
    },
  },
  plugins: [],
}

