/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: '#F7F6F3',
          secondary: '#EEEDE9',
          surface: '#FFFFFF',
          silver: '#DCDDDF',
        },
        ink: {
          DEFAULT: '#17191D',
          soft: '#17191D',
          muted: '#777777',
        },
        accent: {
          DEFAULT: '#256FA3',
          hover: '#1D5A85',
          soft: '#EBF3FA',
        },
      },
      fontFamily: {
        serif: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        editorial: '0 14px 40px -16px rgba(23, 25, 29, 0.08), 0 4px 12px -4px rgba(23, 25, 29, 0.04)',
        'editorial-hover': '0 24px 56px -16px rgba(23, 25, 29, 0.12), 0 8px 20px -6px rgba(23, 25, 29, 0.05)',
        'editorial-sm': '0 6px 20px -8px rgba(23, 25, 29, 0.07)',
      },
    },
  },
  plugins: [],
};
