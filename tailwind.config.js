/** Tailwind build config for BTS. Colours and fonts carried over from the approved design. */
module.exports = {
  content: ['./index.html', './js/**/*.js'],
  theme: {
    extend: {
      colors: {
        brand: {
          ivory: '#FBF9F4', ivoryDark: '#F4EFE6', sand: '#EAE5D8',
          forest: '#14241B', forestDeep: '#0D1812', forestLight: '#1A2E22',
          olive: '#4A5D4E', gold: '#C5A869', goldDark: '#B89758', goldLight: '#E8D7B0',
          charcoal: '#1E2621', charcoalSoft: '#2C3530', muted: '#627067', redAccent: '#B9382E'
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Space Grotesk"', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        serifCallout: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        calligraphic: ['"Alex Brush"', '"Brush Script MT"', 'cursive']
      }
    }
  },
  plugins: [require('@tailwindcss/forms')]
};
