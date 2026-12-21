/** Guards for what search engines and link previews rely on. */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FAQ } from './content/faq';
import { GUIDES } from './guides/content';
import { GuidePage, NotFoundPage } from './guides/GuidePage';
import { GUIDE_LINKS } from './guides/list';
import { Root } from './Root';

const root = join(__dirname, '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const meta = (attr: string, name: string) =>
  html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`))?.[1] ?? '';

describe('page head', () => {
  it('has a title and description that fit in search results', () => {
    const title = html.match(/<title>(.*?)<\/title>/)?.[1].replace('&amp;', '&') ?? '';
    expect(title).toContain('Subway Surfers City');
    expect(title.length).toBeLessThanOrEqual(60); // longer titles get cut off in results
    expect(title).toContain('Coins City');
    const desc = meta('name', 'description');
    expect(desc).toContain('Subway Surfers City');
    expect(desc.length).toBeGreaterThanOrEqual(110);
    expect(desc.length).toBeLessThanOrEqual(160);
  });

  it('has canonical, Open Graph and Twitter tags filled in at build time', () => {
    expect(html).toContain('<link rel="canonical" href="__SITE_URL__/">');
    expect(meta('property', 'og:image')).toBe('__SITE_URL__/og-image.png');
    expect(meta('name', 'twitter:card')).toBe('summary_large_image');
    expect(html).toContain('<!--app-html-->');
    expect(html).toContain('<!--app-head-->');
  });

  it('points only at icons and files that exist', () => {
    for (const f of ['favicon.svg', 'favicon-48.png', 'apple-touch-icon.png', 'og-image.png', 'site.webmanifest', 'icon-192.png', 'icon-512.png']) {
      expect(existsSync(join(root, 'public', f)), f).toBe(true);
    }
  });
});

describe('pre-rendered start screen', () => {
  const page = renderToString(<Root />);

  it('renders without a browser, with a keyword-rich h1', () => {
    const h1 = page.match(/<h1[^>]*>(.*?)<\/h1>/s)?.[1].replace(/<[^>]+>/g, ' ') ?? '';
    expect(h1).toContain('Subway Surfers City');
  });

  it('leaves closed pop-ups empty, so no text is hidden or repeated', () => {
    expect(page).not.toContain('Downloaded. Now put it back.');
    expect(page).not.toContain('Your changes');
    expect(page.match(/Find the profile file on your phone/g)).toHaveLength(1);
  });

  it('includes every FAQ question and answer as text', () => {
    for (const f of FAQ) {
      expect(page).toContain(f.q.replace(/'/g, '&#x27;'));
      expect(page).toContain(f.a.slice(0, 40).replace(/'/g, '&#x27;'));
    }
  });
});

describe('guide pages', () => {
  it('each has a unique title and description that fit in search results', () => {
    for (const g of GUIDES) {
      expect(g.title, g.slug).toContain('Subway Surfers City');
      expect(g.title.length, g.slug).toBeLessThanOrEqual(65);
      expect(g.description.length, g.slug).toBeGreaterThanOrEqual(110);
      expect(g.description.length, g.slug).toBeLessThanOrEqual(160);
      expect(g.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
    expect(new Set(GUIDES.map((g) => g.title)).size).toBe(GUIDES.length);
    expect(new Set(GUIDES.map((g) => g.description)).size).toBe(GUIDES.length);
  });

  it('render with one h1, the steps, and links back to the editor', () => {
    for (const g of GUIDES) {
      const html = renderToString(<GuidePage guide={g} />);
      expect(html.match(/<h1/g), g.slug).toHaveLength(1);
      expect(html).toContain('href="/"');
      for (const s of g.steps?.items ?? []) expect(html).toContain(s.name.replace(/'/g, '&#x27;'));
      expect(html).not.toContain('**');
    }
  });

  it('are all linked from the editor start screen', () => {
    const page = renderToString(<Root />);
    expect(GUIDE_LINKS).toHaveLength(GUIDES.length);
    for (const g of GUIDES) expect(page).toContain(`href="/${g.slug}"`);
  });

  it('has a not-found page that links home', () => {
    expect(renderToString(<NotFoundPage />)).toContain('href="/"');
  });
});
