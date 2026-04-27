/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        green: {
          deep:  '#0a4a2f',
          main:  '#14784a',
          mid:   '#1a9a5c',
          light: '#e8f5ee',
          pale:  '#f2faf5',
        },
        gold: '#f0a500',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        body:    ['"DM Sans"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}