/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#003466",
        seatGreen: "#4A8C6F",
        seatBlue: "#003466",
        seatGray: "#C8C9CA",
        ctaYellow: "#FFCC00",
        pageBg: "#F2F2F2",
      },
    },
  },
  plugins: [],
};
