import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

const cleanGamifiedAssets = {
  name: 'clean-gamified-assets',
  buildStart() {
    const dir = path.resolve(process.cwd(), 'assets');
    if (!fs.existsSync(dir)) return;
    for (const file of fs.readdirSync(dir)) {
      if (file.startsWith('gamified-')) fs.unlinkSync(path.join(dir, file));
    }
  }
};

export default defineConfig({
  plugins: [cleanGamifiedAssets, react(), tailwindcss()],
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
