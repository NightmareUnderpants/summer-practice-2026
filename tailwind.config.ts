import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#101828",
        panel: "#172033",
        cyanline: "#38d6c8"
      },
      boxShadow: {
        widget: "0 16px 34px rgba(15, 23, 42, 0.24)"
      }
    }
  },
  plugins: []
} satisfies Config;
