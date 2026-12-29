import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#F5F3ED",
        card: "#FFFEFA",
        border: "rgba(32, 35, 31, 0.14)",
        primary: "#20231F",
        secondary: "#656A62",
        ink: "#20231F",
        mint: "#DCE7D8",
        coral: "#B45B3D",
        lilac: "#D7D1FF",
        sky: "#C8DCF8",
        "yellow-500": "#F6C85F",
        "yellow-500-glow": "rgba(246, 200, 95, 0.20)",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      fontSize: {
        "clamp-hero": "clamp(3.5rem, 8vw, 10rem)",
        "clamp-h2": "clamp(2rem, 5vw, 4.5rem)",
      },
      boxShadow: {
        "glow": "0 0 40px -8px rgba(250, 204, 21, 0.2)",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
export default config;
