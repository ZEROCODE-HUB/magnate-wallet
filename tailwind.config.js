const { light } = require('./src/shared/theme/tokens.json');
const colors = Object.fromEntries(
  Object.keys(light).map((name) => [name, `var(--magnate-${name})`]),
);

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.tsx', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors,
      fontFamily: { sans: ['Inter_400Regular'] },
      borderRadius: { card: '16px' },
    },
  },
  plugins: [],
};
