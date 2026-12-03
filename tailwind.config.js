/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Noto Sans Sinhala', 'Noto Sans Tamil', 'system-ui', 'sans-serif'],
      },
      colors: {
        studio: {
          bg: '#070c18',
          surface: '#0f172a',
          card: '#131d35',
          border: 'rgba(148, 163, 184, 0.16)',
        },
      },
    },
  },
  plugins: [],
};
