/**
 * Guards for the app's core privacy promise: save files are only ever handled in
 * the browser. These tests fail if someone adds code that could send data away.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '..');

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return sourceFiles(p);
    return /\.(ts|tsx|js)$/.test(e.name) && !/\.test\.tsx?$/.test(e.name) ? [p] : [];
  });
}

describe('frontend never sends data anywhere', () => {
  const NETWORK = /\bfetch\s*\(|XMLHttpRequest|sendBeacon|new\s+WebSocket|new\s+EventSource|\bimportScripts\s*\(|navigator\.serviceWorker/;
  const files = [...sourceFiles(join(root, 'src')), join(root, 'public', 'theme-init.js')];

  it.each(files.map((f) => [f.slice(root.length + 1), f]))('%s has no network calls', (_name, file) => {
    expect(readFileSync(file, 'utf8')).not.toMatch(NETWORK);
  });

  it('analytics only records page views, never custom events or data', () => {
    // Vercel's track() can attach custom data to events; it must never be used here.
    for (const file of files) {
      const src = readFileSync(file, 'utf8');
      expect(src).not.toMatch(/\btrack\b[^;]*from\s*['"]@vercel\/analytics/);
      expect(src).not.toMatch(/window\.va\s*\(/);
    }
    const app = readFileSync(join(root, 'src', 'Root.tsx'), 'utf8');
    expect(app).toMatch(/<Analytics beforeSend=\{scrubUrl\}/);
    const guides = readFileSync(join(root, 'src', 'guide-entry.ts'), 'utf8');
    expect(guides).toMatch(/inject\(\{ beforeSend: scrubUrl \}\)/);
  });

  it.each(['index.html', 'guide.html'])('%s has no inline scripts and loads nothing from other sites', (page) => {
    const html = readFileSync(join(root, page), 'utf8');
    expect(html).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/); // every <script> has a src
    expect(html).not.toMatch(/(src|href)="(https?:)?\/\//); // no third-party URLs
  });
});

describe('security headers', () => {
  type Header = { key: string; value: string };
  const vercel = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8')) as { headers: { source: string; headers: Header[] }[] };
  const site = vercel.headers.find((h) => h.source === '/(.*)')?.headers ?? [];
  const get = (k: string) => site.find((h) => h.key.toLowerCase() === k.toLowerCase())?.value ?? '';

  it('locks the page down with a strict Content-Security-Policy', () => {
    const csp = get('Content-Security-Policy');
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("script-src 'self'"); // no inline or remote scripts
    expect(csp).toContain("connect-src 'self'"); // can't send data to other sites
    expect(csp).toContain("form-action 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toMatch(/unsafe-(inline|eval)/);
  });

  it('sets the other protective headers', () => {
    expect(get('X-Content-Type-Options')).toBe('nosniff');
    expect(get('Referrer-Policy')).toBe('no-referrer');
    expect(get('Strict-Transport-Security')).toMatch(/max-age=\d+/);
  });
});
