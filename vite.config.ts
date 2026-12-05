import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: false, // public/manifest.webmanifest is used as-is
      workbox: {
        globPatterns: ['**/*.{js,css,html,json,svg,png,ico,webmanifest,mp3,m4a}'],
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],
  test: { include: ['tests/**/*.test.ts'] },
});
