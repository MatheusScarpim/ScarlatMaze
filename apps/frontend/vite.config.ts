import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': '/src'
    }
  },
  css: {
    preprocessorOptions: {},
    devSourcemap: true
  },
  server: {
    port: 5173,
    host: '0.0.0.0'
  }
});
