/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}', './node_modules/gold-ui-kit/dist/**/*.{js,mjs}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif']
      },
      colors: {
        // The frame: a soft ink (near-black, a little cool) for the menu rail and text, mint for what is
        // active or good, sky for the second series of a chart.
        ink: {
          50: '#f4f6f8',
          100: '#e7eaef',
          200: '#cfd5de',
          300: '#a9b2c0',
          400: '#7c8799',
          500: '#5b6578',
          600: '#454e60',
          700: '#343b4b',
          800: '#242a35',
          900: '#171b23',
          950: '#0e1117'
        },
        mint: {
          50: '#ecfdf6',
          100: '#d2f9e9',
          200: '#a7f2d4',
          300: '#6fe5ba',
          400: '#36d29c',
          500: '#14b886',
          600: '#0a9a70',
          700: '#0b7a5b',
          800: '#0e614a',
          900: '#0e503e'
        }
      },
      boxShadow: {
        // A hairline ring and a short, slightly darker edge underneath: cards look set on the canvas, not floating.
        card: '0 0 0 1px rgb(26 26 26 / 0.06), 0 1px 0 0 rgb(26 26 26 / 0.10), 0 1px 3px rgb(26 26 26 / 0.04)',
        pane: '0 0 0 1px rgb(14 17 23 / 0.04), 0 18px 40px -20px rgb(14 17 23 / 0.18)',
        lift: '0 18px 40px -16px rgb(14 17 23 / 0.28)'
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'slide-in': { from: { transform: 'translateX(-100%)' }, to: { transform: 'none' } },
        'slide-in-right': { from: { transform: 'translateX(100%)' }, to: { transform: 'none' } },
        rise: { from: { opacity: '0', transform: 'translateY(6px)' }, to: { opacity: '1', transform: 'none' } }
      },
      animation: {
        'fade-in': 'fade-in .15s ease-out',
        'slide-in': 'slide-in .2s ease-out',
        'slide-in-right': 'slide-in-right .2s ease-out',
        rise: 'rise .25s ease-out both'
      }
    }
  },
  plugins: []
}
