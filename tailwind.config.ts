import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        emerald: {
          DEFAULT: "#145A45",
          dark: "#0D4434",
          soft: "#E8F0EC"
        },
        cream: "#F7F3E9",
        gold: "#C6A15B",
        charcoal: "#252A27",
        paper: "#FCFBF8"
      },
      fontFamily: {
        sans: ["Inter", "Arial", "sans-serif"],
        arabic: ["Amiri", '"Noto Naskh Arabic"', "serif"]
      },
      boxShadow: {
        card: "0 8px 26px rgba(37, 42, 39, 0.06)"
      }
    }
  },
  plugins: []
};

export default config;
