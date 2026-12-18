/**
 * Runs after `vite build` (see the build script in package.json):
 * - renders the start screen into dist/index.html so search engines and link previews
 *   see real content without running JavaScript;
 * - fills in the site's address for canonical/Open Graph tags;
 * - adds structured data (JSON-LD) and writes robots.txt and sitemap.xml.
 *
 * The site's address comes from SITE_URL if set, else Vercel's production domain
 * (VERCEL_PROJECT_PRODUCTION_URL, set automatically on Vercel builds).
 */
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = `${root}dist/`;

const fromVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
const site = (process.env.SITE_URL || fromVercel || 'https://coins-city.vercel.app').replace(/\/+$/, '');
if (!/^https:\/\/[a-z0-9.-]+$/i.test(site)) throw new Error(`SITE_URL must look like https://example.com, got: ${site}`);

const { render, FAQ } = await import(pathToFileURL(`${root}.ssr/entry-server.js`).href);

/** JSON inside <script> must not be able to close the tag. */
const safeJson = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Coins City',
    alternateName: ['Subway Surfers City Save Editor', 'Subway Surfers City Coins Editor'],
    keywords:
      'Subway Surfers City, Subway Surfers City save editor, Subway Surfers City coins, Subway Surfers City keys, Subway Surfers coins, Subway Surfers City mod APK alternative, Subway Surfers City hack alternative',
    url: `${site}/`,
    description:
      'Free Subway Surfers City save editor. Change coins, keys, surfers, boards and your level in your profile file, in your browser.',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    image: `${site}/og-image.png`,
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

// Preload the two Latin font files so the headline doesn't jump when its font arrives.
const fonts = readdirSync(`${dist}assets`).filter((f) => /^(lilita-one-latin-400-normal|nunito-latin-wght-normal)-.+\.woff2$/.test(f));
if (fonts.length !== 2) throw new Error(`Expected 2 fonts to preload, found: ${fonts.join(', ')}`);
const preloads = fonts.map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin>`);

const htmlPath = `${dist}index.html`;
let html = readFileSync(htmlPath, 'utf8');
for (const mark of ['<!--app-html-->', '<!--app-head-->', '__SITE_URL__']) {
  if (!html.includes(mark)) throw new Error(`dist/index.html is missing ${mark}`);
}
html = html
  .replace('<!--app-html-->', () => render())
  .replace('<!--app-head-->', () => [...preloads, ...jsonLd.map((d) => `<script type="application/ld+json">${safeJson(d)}</script>`)].join('\n  '))
  .replaceAll('__SITE_URL__', site);
writeFileSync(htmlPath, html);

writeFileSync(`${dist}robots.txt`, `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${site}/sitemap.xml\n`);

const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  `${dist}sitemap.xml`,
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${site}/</loc><lastmod>${today}</lastmod></url>
</urlset>
`,
);

rmSync(`${root}.ssr`, { recursive: true, force: true });
console.log(`Pre-rendered dist/index.html for ${site} (+ robots.txt, sitemap.xml)`);
