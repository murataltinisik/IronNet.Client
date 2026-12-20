import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// The browser always calls the API on the same origin (/api/...). In development Vite forwards
// those requests to VITE_API_URL; in production Nginx does (deploy/nginx.conf). So the API needs no
// CORS setup and the access token never goes to another origin.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const target = env.VITE_API_URL || 'http://localhost:5080'
  return {
    plugins: [react()],
    build: {
      rollupOptions: {
        output: {
          // Libraries change less often than the app: separate files stay cached between deploys.
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            redux: ['@reduxjs/toolkit', 'react-redux'],
            ui: ['gold-ui-kit']
          }
        }
      },
      chunkSizeWarningLimit: 900
    },
    server: {
      port: 5173,
      // "/api/" with the slash: "/api" alone would also send the /api-keys page to the API.
      proxy: { '/api/': { target, changeOrigin: true, secure: false } }
    },
    preview: {
      proxy: { '/api/': { target, changeOrigin: true, secure: false } }
    }
  }
})
