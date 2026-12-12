import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

// Link previews need absolute URLs. Vercel provides the production domain at build time;
// locally %SITE_URL% becomes an empty string, so the tags fall back to root-relative paths.
function siteUrl(): Plugin {
  return {
    name: 'site-url',
    transformIndexHtml(html) {
      const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
      return html.replaceAll('%SITE_URL%', host ? `https://${host}` : '');
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), siteUrl()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
});
