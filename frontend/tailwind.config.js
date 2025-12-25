/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#4F46E5',
        secondary: '#14B8A6',
        accent: '#F59E0B',
        beginner: '#10B981',
        intermediate: '#3B82F6',
        advanced: '#8B5CF6',
      },
    },
  },
  plugins: [],
}
