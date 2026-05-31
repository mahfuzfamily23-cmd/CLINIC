/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Tajawal', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        clinic: {
          mint: '#66c6b4',
          teal: '#159895',
          sky: '#6eb6d6',
          ink: '#17324d',
          pearl: '#f4fbfb',
          rose: '#f6a7a2',
        },
      },
      boxShadow: {
        glass: '0 24px 60px rgba(30, 82, 101, 0.18)',
      },
    },
  },
  plugins: [],
};
