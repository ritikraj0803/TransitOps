/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Sleek premium dark palette (Linear/Notion vibes)
        dark: {
          bg: '#0B0F19',       // Deep space background
          card: '#161B26',     // Card surface
          border: '#242B3D',   // Borders
          accent: '#313C52',   // Hover background
          text: '#F3F4F6',     // Off-white primary text
          muted: '#9CA3AF'     // Gray secondary text
        },
        brand: {
          primary: '#3B82F6',   // Electric blue
          secondary: '#8B5CF6', // Purple
          success: '#10B981',   // Emerald
          warning: '#F59E0B',   // Amber
          danger: '#EF4444'     // Rose
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
