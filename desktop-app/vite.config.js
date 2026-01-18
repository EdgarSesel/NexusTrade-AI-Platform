import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc' // (Or '@vitejs/plugin-react' if that is what you had)

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // PROXY RULE 1: Forward /register to Python
      '/register': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        secure: false,
      },
      // PROXY RULE 2: Forward /login to Python
      '/login': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        secure: false,
      },
      // PROXY RULE 3: Forward /analyze to Python
      '/analyze': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        secure: false,
      }
    }
  }
})