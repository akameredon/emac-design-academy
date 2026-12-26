import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  root: '.',
  publicDir: false,
  build: {
    outDir: '.',
    emptyOutDir: false,
    rollupOptions: {
      input: 'gamified.html'
    }
  }
});
