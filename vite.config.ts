import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// SciFi Networks — ISP Operations Platform
// Vite build config. PWA manifest is defined here (single source of truth)
// rather than a static manifest.json so icons/theme stay in sync with the
// design tokens in src/styles/tokens.css.
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'SciFi Networks — Operations Platform',
        short_name: 'SciFi Networks',
        description: 'ISP operations and business management platform.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait-primary',
        background_color: '#070d1a',
        theme_color: '#00d4ff',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // App shell + static assets only. Never cache authenticated API
        // responses here — data freshness/security is handled by Supabase
        // client-side, not the service worker.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallbackDenylist: [/^\/api/],
      },
    }),
  ],
  server: {
    port: 5173,
  },
});
