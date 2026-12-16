import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Proxy /api -> backend Spring Boot (puerto 8080) para evitar CORS en desarrollo.
// Regla de la guía de frontend: el navegador solo habla con Vite; Vite reenvía al backend.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8080'
    }
  }
});
