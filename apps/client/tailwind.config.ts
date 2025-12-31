import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Space Grotesk", "sans-serif"],
        display: ["Space Grotesk", "sans-serif"]
      },
      colors: {
        ink: {
          900: "#0b1b1e",
          700: "#1e363a",
          500: "#31545b"
        },
        sage: {
          500: "#5bb5a2",
          300: "#97d2c4"
        },
        sun: {
          500: "#f7b267",
          300: "#f9d49a"
        },
        mist: "#f5f3ef",
        stone: "#f2efe9"
      },
      boxShadow: {
        soft: "0 12px 40px rgba(15, 23, 42, 0.12)",
        card: "0 12px 30px rgba(24, 39, 75, 0.08)"
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem"
      },
      keyframes: {
        floatIn: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        }
      },
      animation: {
        floatIn: "floatIn 0.6s ease-out"
      }
    }
  },
  plugins: []
};

export default config;
