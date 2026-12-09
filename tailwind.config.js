/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#4F46E5',
          dark: '#4338CA',
          tint: '#EEF2FF',
        },
        ink: '#0F172A',
        body: '#475569',
        muted: '#94A3B8',
        line: '#E2E8F0',
        app: '#F8FAFC',
        success: { DEFAULT: '#16A34A', bg: '#DCFCE7' },
        danger: { DEFAULT: '#DC2626', bg: '#FEE2E2' },
        warning: { DEFAULT: '#D97706', bg: '#FEF3C7' },
        info: { DEFAULT: '#2563EB', bg: '#DBEAFE' },
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,23,42,0.06)',
      },
      borderRadius: {
        card: '12px',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
