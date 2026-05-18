/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        council: {
          blue: '#1D4ED8',
          primary: '#2563EB',
          light: '#F8FAFC',
          border: '#E5E7EB',
          text: '#111827',
        },
        event: {
          plenary: '#2563EB',
          committee: '#8B5CF6',
          special: '#22C55E',
          member: '#F59E0B',
          personal: '#6B7280',
        },
        clock: {
          red: '#EF4444',
        },
      },
      fontFamily: {
        sans: [
          '"Pretendard"',
          '"Apple SD Gothic Neo"',
          '"Noto Sans KR"',
          'system-ui',
          'sans-serif',
        ],
      },
      keyframes: {
        floaty: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        jump: {
          '0%, 100%': { transform: 'translateY(0px) scale(1)' },
          '50%': { transform: 'translateY(-30px) scale(1.05)' },
        },
      },
      animation: {
        floaty: 'floaty 3s ease-in-out infinite',
        jump: 'jump 0.6s ease-out',
      },
    },
  },
  plugins: [],
};
