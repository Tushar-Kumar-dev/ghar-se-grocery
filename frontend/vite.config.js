import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // Default to live Render backend unless local backend is explicitly specified
  const target = env.VITE_BACKEND_TARGET || env.VITE_API_URL || 'https://ghar-se-grocery.onrender.com';
  const sanitizedTarget = target.replace(/\/api\/?$/, '');

  return {
    plugins: [react()],
    server: {
      port: 5173,
      host: true,
      proxy: {
        '/api': {
          target: sanitizedTarget,
          changeOrigin: true,
          secure: false,
          configure: (proxy) => {
            // Gracefully handle connection errors without dumping noisy stack traces
            proxy.on('error', (err, req, res) => {
              if (res && !res.headersSent) {
                res.writeHead(502, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Backend server unreachable', message: err.message }));
              }
            });
          },
        },
      },
    },
  };
});