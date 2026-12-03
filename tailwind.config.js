/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      /* Luxury-minimal palette: warm canvas #FAF8F4, ink #1C1F1A, deep green #233829, clay #9E6346, hairline #E3DFD6.
         The default emerald / amber / stone scales are re-pointed here so every page changes at once.
         emerald-950 = page background, emerald-900 = cards, stone-50..400 = text (dark to light). */
      colors: {
        emerald: {
          50: "#F3F6F2", 100: "#E6EDE4", 200: "#CBD9C8", 300: "#9DB59A", 400: "#6E8B6A",
          500: "#233829", 600: "#233829", 700: "#233829", 800: "#18281D", 900: "#F2EFE9", 950: "#FAF8F4",
        },
        amber: {
          50: "#F8F1EA", 100: "#EFE0D0", 200: "#DFC3A6", 300: "#9E6346", 400: "#9E6346",
          500: "#9E6346", 600: "#8A553B", 700: "#744630", 800: "#5C3825", 900: "#3B2616", 950: "#26180D",
        },
        stone: {
          50: "#1C1F1A", 100: "#2B2F29", 200: "#3E433B", 300: "#5C6158", 400: "#8C9086",
          500: "#8C9086", 600: "#A9ACA3", 700: "#C9C6BC", 800: "#E3DFD6", 900: "#1C1F1A", 950: "#12140F",
        },
      },
      fontFamily: {
        serif: ["Cormorant Garamond", "Noto Sans Devanagari", "Georgia", "serif"],
        sans: ["Plus Jakarta Sans", "Noto Sans Devanagari", "sans-serif"],
      },
    },
  },
  plugins: [],
};
