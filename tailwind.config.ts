import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  // الوضع الداكن بالكلاس .dark على <html> (يضبطه المدير)، ولوحة التحكم (.light-only) تبقى فاتحة دائماً
  darkMode: ["variant", "&:is(.dark *):not(:is(.light-only, .light-only *))"],
  theme: {
    extend: {
      fontFamily: { sans: ["var(--font-cairo)", "Tahoma", "sans-serif"] },
      colors: {
        // Theme colors come from CSS variables set from the admin panel (lib/branding.ts)
        sky: { brand: "rgb(var(--c-primary) / <alpha-value>)", dark: "rgb(var(--c-primary-dark) / <alpha-value>)" },
        coral: "#f0625f",
        violet: { brand: "rgb(var(--c-accent) / <alpha-value>)" },
        maroon: "#7a1f2b",
      },
    },
  },
  plugins: [],
} satisfies Config;
