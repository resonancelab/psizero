/* eslint-disable @typescript-eslint/no-explicit-any */
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";


// SPA fallback middleware that properly serves index.html
const spaFallback = () => {
  return {
    name: 'spa-fallback',
    configureServer(server: any) {
      const { middlewares } = server;
      
      // Handle SPA routes by serving index.html
      middlewares.use((req: any, res: any, next: any) => {
        // Skip if it's an API route, static file, or not a GET request
        if (req.method !== 'GET' ||
            req.url.startsWith('/v1') ||
            req.url.startsWith('/api') ||
            req.url.startsWith('/health') ||
            req.url.startsWith('/docs') ||
            req.url.includes('.') ||
            !req.headers.accept?.includes('text/html')) {
          return next();
        }
        
        // For client-side routes, serve index.html
        req.url = '/index.html';
        next();
      });
    }
  };
};

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 5173,
    fs: {
      strict: false
    },
    proxy: {
      // Proxy API requests to the Go backend
      '/v1': {
        target: 'https://nphardsolver.com',
        changeOrigin: true,
        secure: false,
      },
      '/api': {
        target: 'https://nphardsolver.com',
        changeOrigin: true,
        secure: false,
      },
      '/health': {
        target: 'https://nphardsolver.com',
        changeOrigin: true,
        secure: false,
      },
      '/docs': {
        target: 'https://nphardsolver.com',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  plugins: [react(), spaFallback(), mode === "development" && componentTagger()].filter(Boolean),
  define: {
    'process.env': {}
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
