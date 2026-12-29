import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import socialPreviewPlugin from './scripts/social-preview-plugin.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), socialPreviewPlugin()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: false,
    // Ignore temp files image editors/Windows create while saving (e.g. "image.png.~tmp");
    // watching them while they're locked crashes the dev server with EBUSY.
    watch: {
      ignored: ['**/*.~tmp', '**/*.tmp', '**/~$*'],
    },
    proxy: {
      '/veena-api': {
        target: 'https://extapi.veenaworld.com/partner/staging/v1',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/veena-api/, ''),
        headers: {
          'x-user-currency': 'INR',
          'x-api-key': 'l3h1EvJdjEatKTDxBBDjq99jhTat6edl731UlTia',
          'X-Partner-Id': 'mpfWKNkb4grRBbc5w53K',
        }
      }
    }
  }
})
