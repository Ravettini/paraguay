import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: "#f8f9fb",
        "surface-container-low": "#f2f4f6",
        "surface-container": "#eceef0",
        "surface-container-high": "#e6e8ea",
        "surface-container-highest": "#e0e3e5",
        "surface-container-lowest": "#ffffff",
        primary: "#001855",
        "primary-container": "#002a84",
        secondary: "#b8120b",
        "on-surface": "#191c1e",
        "on-surface-variant": "#43474f",
        outline: "#737780",
        "outline-variant": "#c3c6d1",
        "error-container": "#ffdad6",
        "on-error-container": "#93000a",
        "secondary-fixed": "#ffdad5",
        "on-secondary-fixed": "#410000",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "0.125rem",
        lg: "0.25rem",
        xl: "0.5rem",
      },
      boxShadow: {
        cloud: "0 20px 40px rgba(25, 28, 30, 0.06)",
      },
    },
  },
  plugins: [],
} satisfies Config;
