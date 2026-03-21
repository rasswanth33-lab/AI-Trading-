export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        accent: {
          400: '#2dd4bf',
          500: '#14b8a6',
        },
      },
      boxShadow: {
        panel: '0 10px 30px rgba(15, 23, 42, 0.35)',
      },
    },
  },
  darkMode: 'class',
  plugins: [],
};
