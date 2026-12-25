import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// ECLIPSE_PREVIEW
const apiProxy = {
  '/api': {
    target: 'http://127.0.0.1:3000',
    changeOrigin: true,
  },
}

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    proxy: apiProxy,
    watch: {
      ignored: ['**/*.bak*', '**/*.py', '**/dist/**'],
    },
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    proxy: apiProxy,
  },
})
