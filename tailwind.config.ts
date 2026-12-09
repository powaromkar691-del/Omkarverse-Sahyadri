import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        sahyadri: {
          ink: "#101915",
          forest: "#172D25",
          stone: "#B58A60",
          saffron: "#E87522",
          gold: "#C7A15B",
          parchment: "#E9DDC7",
          ivory: "#F4F0E8"
        }
      },
      fontFamily: {
        sans: ["Arial", "Helvetica", "sans-serif"],
        display: ["Georgia", "serif"]
      }
    }
  },
  plugins: []
};

export default config;
