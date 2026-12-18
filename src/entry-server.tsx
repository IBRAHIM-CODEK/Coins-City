/**
 * Build-time only: renders the start screen to static HTML so search engines and link
 * previews see the real content without running JavaScript. Used by scripts/prerender.mjs.
 */
import { renderToString } from 'react-dom/server';
import { Root } from './Root';

export { FAQ } from './content/faq';

export function render(): string {
  return renderToString(<Root />);
}
