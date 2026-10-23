/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          DEFAULT: '#0a0a0c',
          card: '#121216',
          border: '#2a2a35',
          muted: '#8a8a9e',
        },
        neon: {
          cyan: '#00f0ff',
          purple: '#b026ff',
          pink: '#ff007f',
          lime: '#39ff14',
          yellow: '#ccff00',
        }
      },
      boxShadow: {
        'neon-cyan': '0 0 20px rgba(0, 240, 255, 0.4), inset 0 0 15px rgba(0, 240, 255, 0.2)',
        'neon-purple': '0 0 20px rgba(176, 38, 255, 0.4), inset 0 0 15px rgba(176, 38, 255, 0.2)',
        'neon-pink': '0 0 20px rgba(255, 0, 127, 0.4), inset 0 0 15px rgba(255, 0, 127, 0.2)',
        'glow-cyan': '0 0 25px rgba(0, 240, 255, 0.6)',
        'glow-purple': '0 0 25px rgba(176, 38, 255, 0.6)',
        'glow-pink': '0 0 25px rgba(255, 0, 127, 0.6)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 3s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-15px)' },
        },
        glow: {
          '0%': { opacity: '0.6', filter: 'brightness(1)' },
          '100%': { opacity: '1', filter: 'brightness(1.2)' },
        }
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'hero-grid': 'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
      }
    },
  },
  plugins: [],
}