/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  // 关闭 preflight（CSS Reset），避免影响 Element Plus 组件与既有楚文化主题样式
  corePlugins: {
    preflight: false
  },
  theme: {
    extend: {
      colors: {
        chu: {
          red: '#8B0000',
          dark: '#5C0000',
          gold: '#DAA520',
          bright: '#FFD700'
        }
      }
    }
  },
  plugins: []
}
