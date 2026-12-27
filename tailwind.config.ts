import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // vtvoterguide palette (design E). Text pairs used, all WCAG AA:
        // ink/paper 14.5, muted/paper 6.0, forest/paper 11.6, white/forest 12.3,
        // gold/forest 7.4, gold-light/forest 8.8, ink/gold 9.2, brown/paper 5.6.
        vt: {
          paper: '#FAF8F2',
          panel: '#F3EEDF',
          rule: '#CFC8B4',
          ink: '#22261F',
          muted: '#5E6156',
          forest: '#1E3A2F',
          gold: '#E9C46A',
          'gold-light': '#E8D9A8',
          brown: '#8A5A12',
        },
        // Warm cream backgrounds
        cream: {
          50: '#FEFDFB',
          100: '#FDF9F3',
          200: '#FAF3E8',
          300: '#F5EBDA',
        },
        // Soft sage greens
        sage: {
          50: '#F4F7F4',
          100: '#E8EFE8',
          200: '#D1DFD1',
          300: '#A8C5A8',
          400: '#7BAA7B',
          500: '#5A8A5A',
          600: '#4A7A4A',
          700: '#3D663D',
          800: '#335533',
          900: '#294429',
        },
        // Warm terracotta accent
        terracotta: {
          50: '#FEF6F3',
          100: '#FDEBE4',
          200: '#FAD4C7',
          300: '#F5B8A3',
          400: '#E8927A',
          500: '#D97856',
          600: '#C45D3A',
          700: '#A34A2E',
          800: '#853D26',
          900: '#6E3321',
        },
        // Warm neutrals
        warmgray: {
          50: '#FAF9F7',
          100: '#F3F1ED',
          200: '#E8E4DD',
          300: '#D5CFC4',
          400: '#B5ADA0',
          500: '#958B7B',
          600: '#7A7064',
          700: '#635B51',
          800: '#524B43',
          900: '#3D3832',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Quicksand', 'sans-serif'],
        body: ['var(--font-body)', 'Nunito', 'sans-serif'],
        // vtvoterguide (design E)
        cond: ['var(--font-cond)', '"Barlow Condensed"', '"Arial Narrow"', 'sans-serif'],
        barlow: ['var(--font-barlow)', 'Barlow', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', '"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
        'soft-lg': '0 4px 25px -5px rgba(0, 0, 0, 0.08), 0 10px 30px -5px rgba(0, 0, 0, 0.05)',
        'inner-soft': 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.03)',
      },
    },
  },
  plugins: [],
};
export default config;
