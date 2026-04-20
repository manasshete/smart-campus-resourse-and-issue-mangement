/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#022448',
        primary_container: '#1e3a5f',
        primary_fixed_variant: '#2d486d',
        surface: '#f7f9fc',
        surface_container_low: '#f2f4f7',
        surface_container_lowest: '#ffffff',
        surface_container_high: '#e8ecf0',
        surface_container_highest: '#dde1e6',
        on_surface: '#191c1e',
        on_surface_variant: '#44474a',
        error: '#ba1a1a',
        error_container: '#ffdad6',
        tertiary_fixed: '#d4edda',
        on_tertiary_fixed_variant: '#1a5c2e',
        outline_variant: '#c4c7cb',
        secondary_container: '#d6e0f4',
        on_secondary_container: '#5a6374',
        primary_fixed_dim: '#adc8f5',
        secondary: '#555f70',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        ambient: '0 8px 40px rgb(0 28 59 / 0.08)',
        nav: '0 8px 30px rgb(0 28 59 / 0.06)',
      },
    },
  },
  plugins: [],
};
