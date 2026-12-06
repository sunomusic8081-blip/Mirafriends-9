import { defineConfig, loadEnv } from 'vite';
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.VITE_API_PROXY || 'http://localhost:3000';
  return {
    base: '/',
    server: {
      host: '0.0.0.0',
      proxy: {
        '/api': { target, changeOrigin: true },
        '/socket.io': { target, changeOrigin: true, ws: true }
      }
    },
    build: { outDir: 'dist', emptyOutDir: true, assetsDir: 'assets', sourcemap: false }
  };
});
