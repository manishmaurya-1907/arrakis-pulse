/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#10100E',
        dune: '#1B1915',
        'dune-elevated': '#24211B',
        spice: '#D97706',
        gold: '#EAB308',
        sand: '#F5F0E6',
        'sand-muted': '#B5A992',
        danger: '#DC2626',
        success: '#16A34A',
      },
      fontFamily: {
        display: ['"Orbitron"', '"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        spice: '0 0 24px rgba(217, 119, 6, 0.22)',
        gold: '0 0 20px rgba(234, 179, 8, 0.22)',
        danger: '0 0 22px rgba(220, 38, 38, 0.28)',
      },
      backgroundImage: {
        'tactical-grid':
          'linear-gradient(rgba(217, 119, 6, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(217, 119, 6, 0.05) 1px, transparent 1px)',
      },
    },
  },
  plugins: [],
};
