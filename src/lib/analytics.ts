import type { BeforeSendEvent } from '@vercel/analytics/react';

/**
 * Vercel Web Analytics records page views only: page path, referring site, country,
 * browser and device type. It uses no cookies, and events go to this site's own
 * /_vercel/insights endpoint.
 *
 * Nothing about a save file is ever sent. As an extra safeguard, query strings and
 * #fragments are stripped from every URL before it's reported.
 */
export function scrubUrl(event: BeforeSendEvent): BeforeSendEvent {
  try {
    const url = new URL(event.url);
    url.search = '';
    url.hash = '';
    return { ...event, url: url.toString() };
  } catch {
    return event;
  }
}
