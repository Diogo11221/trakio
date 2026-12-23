import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Without the app's address every "Instalar" button would point to localhost.
if (process.env.VERCEL && !process.env.VITE_APP_URL?.startsWith('https://')) {
  throw new Error('Set VITE_APP_URL to the https:// address of the Trakio app before deploying the landing page.');
}

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: { input: ['index.html', 'privacidade.html', 'termos.html'] },
  },
});
