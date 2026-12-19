/**
 * Build-time only: renders pages to static HTML so search engines and link previews see
 * the real content without running JavaScript. Used by scripts/prerender.mjs.
 */
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { GUIDES, GuidePage, NotFoundPage, plain } from './guides/GuidePage';
import { Root } from './Root';

export { FAQ } from './content/faq';
export { GUIDES, plain };

/** The editor's start screen. The browser attaches to this HTML (hydrateRoot). */
export function render(): string {
  return renderToString(<Root />);
}

/** A guide page: static HTML, no React in the browser. */
export function renderGuide(slug: string): string {
  const guide = GUIDES.find((g) => g.slug === slug);
  if (!guide) throw new Error(`No guide called ${slug}`);
  return renderToStaticMarkup(<GuidePage guide={guide} />);
}

export function renderNotFound(): string {
  return renderToStaticMarkup(<NotFoundPage />);
}
