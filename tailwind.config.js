export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {
    colors: { ink: '#08080a', panel: '#111114', line: '#26252a', gold: { DEFAULT: '#c9a24b', light: '#ecd28a', dark: '#8c6d27' } },
    fontFamily: { display: ['Montserrat', 'Alexandria', 'sans-serif'], sans: ['Inter', 'Alexandria', 'system-ui', 'sans-serif'] },
  } },
}
