import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        pinka: {
          rose: "#E85D9E",
          soft: "#FCE4EC",
          blush: "#FFF7FA",
          hot: "#D63384",
          deep: "#AD285F",
          charcoal: "#34313A",
          gray: "#8A8490",
        },
      },
      fontFamily: {
        heading: ["var(--font-poppins)", "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 8px 30px -12px rgba(173, 40, 95, 0.25)",
        card: "0 4px 20px -8px rgba(173, 40, 95, 0.18)",
      },
      keyframes: {
        rise: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        sheet: {
          "0%": { transform: "translateY(100%)" },
          "100%": { transform: "translateY(0)" },
        },
      },
      animation: {
        rise: "rise 0.6s ease-out both",
        sheet: "sheet 0.28s ease-out both",
      },
    },
  },
  plugins: [],
};
export default config;
