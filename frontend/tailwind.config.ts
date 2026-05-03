import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#151611',
        paper: '#f7f4ec',
        rail: '#252820',
        copper: '#b86b3f',
        signal: '#126c67',
        limewash: '#d9dfc7'
      },
      boxShadow: {
        panel: '0 18px 60px rgba(21, 22, 17, 0.12)'
      }
    }
  },
  plugins: []
} satisfies Config;

