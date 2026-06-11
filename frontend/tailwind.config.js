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
          surface: "#0D0716",
          card: "#191024",
        },
      },
      boxShadow: {
        glow: "0 0 40px -10px rgba(143, 43, 191, 0.45)",
        "glow-magenta": "0 0 30px -10px rgba(235, 60, 150, 0.5)",
      },
      animation: {
        "pulse-dot": "pulse-dot 2s ease-in-out infinite",
      },
      keyframes: {
        "pulse-dot": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.35" },
        },
      },
    },
  },
  plugins: [],
};
