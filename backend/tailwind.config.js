/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        jarvis: {
          cyan: "#00f0ff",
          blue: "#0070f3",
          dark: "#080c14",
          surface: "#0d1424",
          border: "#1a263d",
          accent: "#38bdf8",
        },
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "spin-slow": "spin 12s linear infinite",
        "reverse-spin": "reverse-spin 16s linear infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
      },
      keyframes: {
        "reverse-spin": {
          from: { transform: "rotate(360deg)" },
          to: { transform: "rotate(0deg)" },
        },
        glow: {
          from: { boxShadow: "0 0 10px #00f0ff, 0 0 20px #00f0ff" },
          to: { boxShadow: "0 0 20px #00f0ff, 0 0 40px #0070f3" },
        },
      },
    },
  },
  plugins: [],
};
