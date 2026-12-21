/**
 * Runs after `vite build` (see the build script in package.json):
 * - renders the start screen into dist/index.html so search engines and link previews
 *   see real content without running JavaScript;
 * - fills in the site's address for canonical/Open Graph tags;
 * - writes each guide page to dist/<slug>.html (served at /<slug> thanks to cleanUrls in
 *   vercel.json) and the not-found page to dist/404.html,
 *   from the guide.html template;
 * - adds structured data (JSON-LD) and writes robots.txt and sitemap.xml.
 *
 * The site's address is SITE_URL if set, else the production address below. It's fixed rather
 * than read from Vercel, because Vercel may report the project's older, shorter domain
 * (coins-city.vercel.app, which now redirects here).
 */
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = `${root}dist/`;

const PRODUCTION_URL = 'https://coins-city-subway-surfers.vercel.app';
const site = (process.env.SITE_URL || PRODUCTION_URL).replace(/\/+$/, '');
if (!/^https:\/\/[a-z0-9.-]+$/i.test(site)) throw new Error(`SITE_URL must look like https://example.com, got: ${site}`);

const { render, renderGuide, renderNotFound, FAQ, GUIDES, plain } = await import(pathToFileURL(`${root}.ssr/entry-server.js`).href);

/** JSON inside <script> must not be able to close the tag. */
const safeJson = (data) => JSON.stringify(data).replace(/</g, '\\u003c');
const ldScript = (d) => `<script type="application/ld+json">${safeJson(d)}</script>`;
const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const jsonLd = [
  // Google takes the site name shown above each search result from this WebSite block.
  // Without it, sites on vercel.app can be labelled "Vercel".
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Coins City',
    alternateName: ['Coins City Save Editor', 'Subway Surfers City Save Editor'],
    url: `${site}/`,
  },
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

// ---------- guide pages and 404, from the guide.html template ----------
const templatePath = `${dist}guide.html`;
const template = readFileSync(templatePath, 'utf8');
for (const mark of ['<!--guide-html-->', '<!--guide-head-->']) {
  if (!template.includes(mark)) throw new Error(`dist/guide.html is missing ${mark}`);
}

function headTags({ title, description, url, noindex = false, ld = [] }) {
  const tags = [
    `<title>${attr(title)}</title>`,
    `<meta name="description" content="${attr(description)}">`,
    noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="index, follow, max-image-preview:large">',
  ];
  if (!noindex) {
    tags.push(
      `<link rel="canonical" href="${url}">`,
      '<meta property="og:type" content="article">',
      '<meta property="og:site_name" content="Coins City">',
      '<meta property="og:locale" content="en_US">',
      `<meta property="og:url" content="${url}">`,
      `<meta property="og:title" content="${attr(title)}">`,
      `<meta property="og:description" content="${attr(description)}">`,
      `<meta property="og:image" content="${site}/og-image.png">`,
      '<meta property="og:image:width" content="1200">',
      '<meta property="og:image:height" content="630">',
      '<meta name="twitter:card" content="summary_large_image">',
      `<meta name="twitter:title" content="${attr(title)}">`,
      `<meta name="twitter:description" content="${attr(description)}">`,
      `<meta name="twitter:image" content="${site}/og-image.png">`,
    );
  }
  return [...tags, ...preloads, ...ld.map(ldScript)].join('\n  ');
}

const fillTemplate = (head, body) => template.replace('<!--guide-head-->', () => head).replace('<!--guide-html-->', () => body);

for (const g of GUIDES) {
  const url = `${site}/${g.slug}`;
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Coins City', item: `${site}/` },
        { '@type': 'ListItem', position: 2, name: g.h1, item: url },
      ],
    },
    g.steps
      ? {
          '@context': 'https://schema.org',
          '@type': 'HowTo',
          name: g.h1,
          description: g.description,
          image: `${site}/og-image.png`,
          tool: { '@type': 'HowToTool', name: 'Coins City save editor' },
          step: g.steps.items.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.name, text: plain(s.text) })),
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: g.h1,
          description: g.description,
          image: `${site}/og-image.png`,
          mainEntityOfPage: url,
        },
  ];
  writeFileSync(`${dist}${g.slug}.html`, fillTemplate(headTags({ title: g.title, description: g.description, url, ld }), renderGuide(g.slug)));
}

writeFileSync(
  `${dist}404.html`,
  fillTemplate(
    headTags({ title: 'Page not found | Coins City', description: 'This page doesn’t exist. Open the Subway Surfers City save editor or read the guides.', noindex: true }),
    renderNotFound(),
  ),
);
rmSync(templatePath);

writeFileSync(`${dist}robots.txt`, `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${site}/sitemap.xml\n`);

const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  `${dist}sitemap.xml`,
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${site}/</loc><lastmod>${today}</lastmod></url>
${GUIDES.map((g) => `  <url><loc>${site}/${g.slug}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`,
);

rmSync(`${root}.ssr`, { recursive: true, force: true });
console.log(`Pre-rendered the editor, ${GUIDES.length} guides and 404 for ${site} (+ robots.txt, sitemap.xml)`);
