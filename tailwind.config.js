/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Derived from the existing SciFi Networks product — kept, not
        // reinvented. Deep-space navy surfaces with a signal-cyan accent,
        // read as "network operations at night" rather than generic dark mode.
        bg: {
          DEFAULT: '#070d1a',
          surface: '#0d1526',
          surface2: '#111d31',
          surface3: '#162338',
        },
        border: {
          DEFAULT: '#1a2e4a',
          strong: '#22395e',
        },
        accent: {
          DEFAULT: '#00d4ff', // signal cyan — links, focus, primary actions
          blue: '#3b82f6',    // secondary accent — informational states
          green: '#10b981',   // success / online / active
        },
        danger: '#ef4444',
        warn: '#f59e0b',
        ink: {
          DEFAULT: '#e2eeff',
          muted: '#4d6a8a',
        },
      },
      fontFamily: {
        sans: ['"Exo 2"', 'system-ui', 'sans-serif'],
        mono: ['"Share Tech Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '10px',
        lg: '16px',
      },
      boxShadow: {
        glow: '0 0 40px rgba(0, 212, 255, 0.12)',
      },
      spacing: {
        sidebar: '236px',
        'sidebar-collapsed': '72px',
      },
      keyframes: {
        pulseDot: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.35 },
        },
        scanline: {
          '0%, 100%': { opacity: 0.4 },
          '50%': { opacity: 1 },
        },
      },
      animation: {
        'pulse-dot': 'pulseDot 2.2s ease-in-out infinite',
        scanline: 'scanline 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
