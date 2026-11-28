import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    watch: {
      usePolling: true, // useful in WSL, Docker, or network drives
    },
    hmr: true,
    // Dev proxy: forward /api and /recipes calls to the backend so you don't get CORS errors in development
    proxy: {
      '/api': {
        target: 'http://localhost:5003',
        changeOrigin: true,
      },
      '/recipes': {
        target: 'http://localhost:5003',
        changeOrigin: true,
      },
    },
  },
})
