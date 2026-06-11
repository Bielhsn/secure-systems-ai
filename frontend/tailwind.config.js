/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Identidade visual Vivo
        vivo: {
          purple: "#660099",
          "purple-dark": "#4D0073",
          "purple-light": "#8F2BBF",
          magenta: "#EB3C96",
          surface: "#1B1130",
          card: "#251A3D",
        },
      },
    },
  },
  plugins: [],
};
