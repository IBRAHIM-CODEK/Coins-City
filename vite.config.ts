import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * The security headers live in vercel.json (that's what production serves).
 * `npm run preview` applies the same headers locally, so the built site can be
 * tested under the real Content-Security-Policy before deploying.
 * (The dev server skips them: its hot-reload needs inline scripts.)
 */
type VercelConfig = { headers: { source: string; headers: { key: string; value: string }[] }[] };
const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8')) as VercelConfig;
const siteHeaders = Object.fromEntries(
  (vercel.headers.find((h) => h.source === '/(.*)')?.headers ?? []).map((h) => [h.key, h.value]),
);

export default defineConfig({
  plugins: [react()],
  // Keep fonts as files instead of inlining small ones as data: URLs, so the CSP can stay font-src 'self'.
  build: {
    assetsInlineLimit: (file) => (/\.(woff2?|ttf|otf)$/.test(file) ? false : undefined),
    // index.html is the editor; guide.html is the template for the static guide and 404 pages.
    rollupOptions: { input: { main: 'index.html', guide: 'guide.html' } },
  },
  preview: { headers: siteHeaders },
});
