import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    modulePreload: {
      resolveDependencies(_filename, deps) {
        return deps.filter((dep) => !dep.includes('campus-3d'));
      },
    },
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react-vendor',
              priority: 20,
              test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
            },
            {
              name: 'campus-3d',
              priority: 15,
              test: /[\\/]node_modules[\\/](three|three-stdlib|@react-three)[\\/]/,
            },
            {
              name: 'leaflet-map',
              priority: 15,
              test: /[\\/]node_modules[\\/]leaflet[\\/]/,
            },
            {
              name: 'motion',
              priority: 15,
              test: /[\\/]node_modules[\\/]framer-motion[\\/]/,
            },
            {
              name: 'router',
              priority: 15,
              test: /[\\/]node_modules[\\/]react-router[\\/]/,
            },
          ],
        },
      },
    },
  },
});
