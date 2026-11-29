/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./lib/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        green: {
          DEFAULT: "#009d00",
          dark: "#008500",
        },
        yellow: "#eae100",
        ink: {
          text: "#646464",
          heading: "#2a2a2a",
          title: "#181b31",
        },
        muted: { DEFAULT: "#999999", 2: "#888888" },
        line: "#e8e8e8",
        soft: "#f5f7fa",
        listing: "#f0f5fa",
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "Noto Sans",
          "sans-serif",
        ],
      },
      borderRadius: {
        pill: "50px",
        card: "2px",
      },
      boxShadow: {
        card: "0 1px 1px rgba(0,0,0,.1)",
        hover: "0 0 20px rgba(216,216,216,.75)",
      },
      maxWidth: {
        container: "1200px",
      },
      container: {
        center: true,
        padding: "0 15px",
        screens: {
          sm: "576px",
          md: "768px",
          lg: "992px",
          xl: "1200px",
        },
      },
    },
  },
  plugins: [],
};
