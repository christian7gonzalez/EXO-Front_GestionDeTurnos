import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://localhost:44393',
        changeOrigin: true,
        secure: false, // Para permitir certificados autofirmados en HTTPS
        rewrite: (path) => path, // Mantener la ruta completa incluyendo /api
      },
    },
  },
})
