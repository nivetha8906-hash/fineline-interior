import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const API_TARGET = process.env.VITE_PROXY_TARGET || 'http://127.0.0.1:5000';

// Hostnames Vite will serve. Cloud previews pass their hostname through
// __VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS, which Vite reads natively.
const extraHosts = [
  ...(process.env.VITE_ALLOWED_HOSTS || '').split(','),
  // Cloud preview hosts for this workspace.
  'n6kci3igxw-3000.agent37.app',
  'pv-11cede4ace28-a37l-6015089f-9f10-44e0-b565-ae3106bdd3cb.freebuff.site',
]
  .map((host) => host.trim())
  .filter(Boolean);

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: Number(process.env.PORT) || 3000,
    strictPort: true,
    allowedHosts: extraHosts,
    proxy: {
      '/api': { target: API_TARGET, changeOrigin: true },
      '/uploads': { target: API_TARGET, changeOrigin: true },
    },
  },
  preview: {
    host: '0.0.0.0',
    port: Number(process.env.PORT) || 3000,
  },
});
