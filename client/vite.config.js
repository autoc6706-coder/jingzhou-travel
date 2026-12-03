import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

/**
 * 静态部署（GitHub Pages）默认部署在 /<repo>/ 子路径下，
 * 所以 base 必须带上仓库名；换仓库名时用 VITE_BASE 覆盖即可。
 */
const base = process.env.VITE_BASE || '/jingzhou-travel/'

export default defineConfig({
  base,
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    }
  }
})
