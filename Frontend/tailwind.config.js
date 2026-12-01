/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        obs: {
          bg: "#05070C",
          panel: "rgba(255,255,255,0.06)",
          panel2: "rgba(255,255,255,0.09)",
          border: "rgba(255,255,255,0.10)",
          text: "#E7ECF5"
        }
      },
      boxShadow: {
        glass: "0 10px 30px rgba(0,0,0,0.45)"
      },
      keyframes: {
        shimmer: {
          "0%": { transform: "translateX(-30%)" },
          "100%": { transform: "translateX(130%)" }
        }
      },
      animation: {
        shimmer: "shimmer 1.8s ease-in-out infinite"
      }
    }
  },
  plugins: []
};

