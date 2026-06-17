/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        primary: {
          50: "#eef3f9",
          100: "#d5e2ef",
          200: "#abc6df",
          300: "#79a5cb",
          400: "#4984b5",
          500: "#2d6a9d",
          600: "#1e3a5f",
          700: "#1a3251",
          800: "#172a43",
          900: "#132236",
        },
        gold: {
          50: "#faf8f2",
          100: "#f3ecd8",
          200: "#e7d9b0",
          300: "#d9c082",
          400: "#cea75c",
          500: "#c9a962",
          600: "#b38e4a",
          700: "#95723e",
          800: "#795c36",
          900: "#634c2f",
        },
      },
      fontFamily: {
        serif: ['"Source Han Serif SC"', '"Noto Serif SC"', 'SimSun', 'serif'],
        sans: ['"Source Han Sans SC"', '"Noto Sans SC"', '"PingFang SC"', 'Microsoft YaHei', 'sans-serif'],
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.5s ease-out forwards',
        'fade-in': 'fadeIn 0.4s ease-out forwards',
        'slide-in': 'slideIn 0.3s ease-out forwards',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateX(-12px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
      },
      boxShadow: {
        'card': '0 4px 24px -8px rgba(30, 58, 95, 0.12)',
        'card-hover': '0 12px 32px -8px rgba(30, 58, 95, 0.2)',
      },
    },
  },
  plugins: [],
};
