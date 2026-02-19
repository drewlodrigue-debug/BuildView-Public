import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fafaf0",
          100: "#f5f0dc",
          200: "#ead9a0",
          300: "#dfc06a",
          400: "#d4a843",
          500: "#c49020",
          600: "#a97818",
          700: "#8a5e14",
          800: "#6e4a13",
          900: "#5a3d11",
        },
      },
    },
  },
  plugins: [],
};

export default config;
