/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        retail: {
          dark: '#080B11',
          surface: '#0E131F',
          card: '#131929',
          cardHover: '#182033',
          border: '#1F293D',
          borderLight: '#2D3A54',
          accent: '#10B981',
          accentHover: '#059669',
          warning: '#F59E0B',
          danger: '#EF4444',
          info: '#06B6D4'
        }
      },
      boxShadow: {
        'glow-sm': '0 0 15px -3px rgba(16, 185, 129, 0.15)',
        'glow-md': '0 0 25px -5px rgba(16, 185, 129, 0.25)',
        'card-dark': '0 10px 30px -10px rgba(0, 0, 0, 0.5), 0 1px 3px rgba(255, 255, 255, 0.05) inset',
        'card-hover': '0 20px 40px -15px rgba(0, 0, 0, 0.6), 0 1px 4px rgba(255, 255, 255, 0.08) inset'
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Space Mono"', 'ui-monospace', 'monospace'],
        handwritten: ['"Architects Daughter"', 'cursive'],
      }
    },
  },
  plugins: [],
}