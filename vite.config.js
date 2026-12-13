import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'development-entry',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.url === '/' || req.url === '/index.html') req.url = '/app.html'
          next()
        })
      },
    },
  ],
  base: './',
  // Keep public/ in the URLs for hosts that serve the repository directly.
  publicDir: false,
  build: { rolldownOptions: { input: 'app.html' } },
})
