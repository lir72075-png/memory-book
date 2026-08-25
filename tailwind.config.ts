import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#4f4334",
        "ink-soft": "#7b6d59",
        cream: "#f5ead6",
        parchment: "#ead9b9",
        kraft: "#b89568",
        umber: "#6d4b30",
        moss: "#8a8f69",
        sage: "#b8b797",
        clay: "#b88972",
        rose: "#d6a99b",
        linen: "#fbf5e8"
      },
      boxShadow: {
        paper: "0 10px 30px rgba(78, 51, 29, 0.16), inset 0 0 30px rgba(111, 76, 40, 0.08)",
        book: "0 22px 35px rgba(40, 24, 12, 0.34), inset 12px 0 18px rgba(59, 38, 21, 0.18)",
        shelf: "0 9px 16px rgba(63, 37, 18, 0.26)"
      },
      fontFamily: {
        cover: ["Baskerville", "Libre Baskerville", "Iowan Old Style", "Hoefler Text", "Times New Roman", "Songti SC", "STSong", "serif"],
        editorial: ["Avenir Next", "Helvetica Neue", "Inter", "PingFang SC", "Hiragino Sans GB", "Arial", "sans-serif"],
        note: ["Songti SC", "STSong", "Noto Serif CJK SC", "Source Han Serif SC", "Iowan Old Style", "Georgia", "serif"],
        caption: ["Avenir Next", "Helvetica Neue", "DIN Alternate", "PingFang SC", "Arial", "sans-serif"],
        serifbook: ["Baskerville", "Libre Baskerville", "Iowan Old Style", "Hoefler Text", "Songti SC", "STSong", "serif"]
      }
    }
  },
  plugins: []
};

export default config;
