import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/campusNav/' : '/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      includeAssets: ['compass.svg'],
      manifest: {
        name: 'CampusNav',
        short_name: 'CampusNav',
        theme_color: '#235f48',
        background_color: '#ffffff',
        icons: [
          { src: 'compass-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'compass-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,jpg}'], navigateFallbackAllowlist: [/^\/(?:\?|$)/] },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: { react: ['react', 'react-dom/client'], motion: ['motion/react'] },
      },
    },
  },
  server: { port: 3000 },
});
