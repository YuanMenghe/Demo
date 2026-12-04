import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  let basePath = (env.VITE_BASE_PATH || '/').trim();
  if (basePath !== '/' && !basePath.startsWith('/')) basePath = `/${basePath}`;
  if (basePath !== '/' && !basePath.endsWith('/')) basePath = `${basePath}/`;

  return {
    base: basePath,
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 3000,
      host: true,
    },
  };
});
