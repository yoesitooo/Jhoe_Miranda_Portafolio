import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { seo } from './plugins/seo';

export default defineConfig({
  plugins: [react(), seo()],
});
