import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function estatelyBackendPlugin(): Plugin {
  return {
    name: 'estately-backend-api',
    async configureServer(server) {
      const { createAppMiddleware } = await import('./server/app.mjs');
      server.middlewares.use(createAppMiddleware());
    },
    async configurePreviewServer(server) {
      const { createAppMiddleware } = await import('./server/app.mjs');
      server.middlewares.use(createAppMiddleware());
    },
  };
}

export default defineConfig({
  plugins: [react(), estatelyBackendPlugin()],
  server: {
    port: 5173,
    strictPort: false,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-motion': ['framer-motion'],
          'vendor-gsap': ['gsap'],
          'vendor-icons': ['lucide-react'],
        },
      },
    },
  },
});
