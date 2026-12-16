/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        mart: {
          50: '#f9f8f5',
          100: '#f2f0e9',
          200: '#e5e1d3',
          300: '#d2cbaf',
          400: '#b8ad85',
          500: '#a19263',
          600: '#85754f',
          700: '#68593e',
          800: '#554935',
          900: '#483f30',
          dark: '#0f1115',
          card: '#161920',
          amber: '#f59e0b',
          glow: '#fbbf24',
          accent: '#10b981'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Georgia', 'Cambria', 'serif']
      }
    },
  },
  plugins: [],
}
