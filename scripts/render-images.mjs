/**
 * Renders the link-preview image and PNG icons into public/ with headless Chrome or Edge.
 * Only needed when the design changes: the PNGs are committed.
 *   node scripts/render-images.mjs            (set CHROME_PATH if the browser isn't found)
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const candidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);
const browser = candidates.find((p) => existsSync(p));
if (!browser) throw new Error('No Chrome/Edge found. Set CHROME_PATH.');

// Headless Chrome won't open a window smaller than about 500px, so icons are drawn in a
// 512px window and scaled down with the device scale factor.
const jobs = [
  { page: 'og-image.html', out: 'og-image.png', w: 1200, h: 630 },
  { page: 'icon.html', out: 'favicon-48.png', w: 48, h: 48 },
  { page: 'icon.html#bg', out: 'apple-touch-icon.png', w: 180, h: 180 },
  { page: 'icon.html#bg', out: 'icon-192.png', w: 192, h: 192 },
  { page: 'icon.html#bg', out: 'icon-512.png', w: 512, h: 512 },
];

const profile = mkdtempSync(join(tmpdir(), 'cc-render-'));
try {
  for (const j of jobs) {
    const [file, hash = ''] = j.page.split('#');
    const scale = j.w < 512 ? j.w / 512 : 1;
    const [w, h] = scale === 1 ? [j.w, j.h] : [512, 512];
    const url = pathToFileURL(join(root, 'scripts', 'images', file)).href + (hash ? `#${hash}` : '');
    execFileSync(browser, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', `--force-device-scale-factor=${scale}`,
      '--default-background-color=00000000', `--user-data-dir=${profile}`, '--virtual-time-budget=3000',
      `--window-size=${w},${h}`, `--screenshot=${join(root, 'public', j.out)}`, url,
    ], { stdio: 'pipe' });
    console.log(`public/${j.out} (${j.w}x${j.h})`);
  }
} finally {
  rmSync(profile, { recursive: true, force: true });
}
