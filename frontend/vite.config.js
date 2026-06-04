import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    port: 5173,
    // Proxy API calls to avoid CORS issues in development
    proxy: {
      '/auth': { target: 'http://localhost:3000', bypass: req => req.headers.accept?.includes('text/html') ? '/index.html' : null },
      '/logout': { target: 'http://localhost:3000', bypass: req => req.headers.accept?.includes('text/html') ? '/index.html' : null },
      '/chat': { target: 'http://localhost:3000', bypass: req => req.headers.accept?.includes('text/html') ? '/index.html' : null },
      '/profile': { target: 'http://localhost:3000', bypass: req => req.headers.accept?.includes('text/html') ? '/index.html' : null },
      '/product': { target: 'http://localhost:3000', bypass: req => req.headers.accept?.includes('text/html') ? '/index.html' : null },
      '/notifications': { target: 'http://localhost:3000', bypass: req => req.headers.accept?.includes('text/html') ? '/index.html' : null },
      '/wishlist': { target: 'http://localhost:3000', bypass: req => req.headers.accept?.includes('text/html') ? '/index.html' : null },
      '/reviews': { target: 'http://localhost:3000', bypass: req => req.headers.accept?.includes('text/html') ? '/index.html' : null },
      '/sliders': { target: 'http://localhost:3000', bypass: req => req.headers.accept?.includes('text/html') ? '/index.html' : null },
      '/admin': { target: 'http://localhost:3000', bypass: req => req.headers.accept?.includes('text/html') ? '/index.html' : null },
      '/offers': { target: 'http://localhost:3000', bypass: req => req.headers.accept?.includes('text/html') ? '/index.html' : null },
      '/urgent-requests': { target: 'http://localhost:3000', bypass: req => req.headers.accept?.includes('text/html') ? '/index.html' : null },
      '/volunteer-opportunities': { target: 'http://localhost:3000', bypass: req => req.headers.accept?.includes('text/html') ? '/index.html' : null },
      '/impact-updates': { target: 'http://localhost:3000', bypass: req => req.headers.accept?.includes('text/html') ? '/index.html' : null },
    },
  },
});
