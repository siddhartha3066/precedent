import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' is required: Forge serves Custom UI from a nested path.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: 'dist', sourcemap: false },
});
