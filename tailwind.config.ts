import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["var(--font-cairo)", "Tahoma", "sans-serif"] },
      colors: {
        sky: { brand: "#29a9e1", dark: "#1b8fc4" },
        coral: "#f0625f",
        violet: { brand: "#7b5cd6" },
        maroon: "#7a1f2b",
      },
    },
  },
  plugins: [],
} satisfies Config;
