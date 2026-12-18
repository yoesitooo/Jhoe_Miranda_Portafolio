import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { seo } from './plugins/seo.ts';

export default defineConfig({
  plugins: [react(), seo()],
  build: {
    rolldownOptions: {
      output: {
        // Keep the shared math and geometry module independently cacheable.
        codeSplitting: { groups: [{ name: 'three-core', test: /three[\\/]build[\\/]three\.core\.js$/ }] },
      },
    },
  },
});
