/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ink: '#182619',
        paper: '#F7F2E7',
        leaf: '#3F7D4C',
        leafDark: '#2E5C38',
        turmeric: '#D9A441',
        clay: '#A85433',
        sky: '#4A7FA7',
        primary: '#3F7D4C',
        secondary: '#182619',
        accent: '#D9A441',
        info: '#4A7FA7',
        bgLight: '#F7F2E7',
        bgDark: '#101B12'
      },
      fontFamily: {
        display: ['Fraunces', 'ui-serif', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace']
      }
    }
  },
  plugins: []
}
