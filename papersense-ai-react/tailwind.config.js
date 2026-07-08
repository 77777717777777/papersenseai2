/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#EAF2FD',
        surface: '#FFFFFF',
        ink: {
          DEFAULT: '#1E2A4A',
          soft: '#4A5B82',
          faint: '#8494B8',
        },
        line: '#D7E4F7',
        primary: {
          DEFAULT: '#3E6FDB',
          dark: '#2E56B8',
          soft: '#DCE7FB',
          faint: '#EFF4FD',
        },
        success: {
          DEFAULT: '#2FB88E',
          soft: '#DCF3EC',
          ink: '#1D7A61',
        },
        review: {
          DEFAULT: '#F2A93B',
          soft: '#FCF0DA',
          ink: '#A66C11',
        },
        danger: {
          DEFAULT: '#E36868',
          soft: '#FBE4E4',
          ink: '#B23F3F',
        },
        lilac: {
          DEFAULT: '#9B8DDB',
          soft: '#EAE6FA',
        },
      },
      fontFamily: {
        display: ['Lexend', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(30, 42, 74, 0.04), 0 4px 16px rgba(30, 42, 74, 0.06)',
        pop: '0 8px 24px rgba(62, 111, 219, 0.14)',
        stamp: '0 2px 8px rgba(47, 184, 142, 0.25)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
}
