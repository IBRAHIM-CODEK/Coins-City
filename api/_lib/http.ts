/**
 * Shared helpers for the Coins City API (Vercel Functions).
 *
 * Files and folders starting with "_" inside api/ are not turned into endpoints.
 *
 * Security rules for every endpoint:
 * - Never accept save files or player data. Saves are decoded and edited only in
 *   the browser; the backend must not receive, log or store them.
 * - Answer only the methods an endpoint needs; everything else gets 405.
 * - No CORS headers: the API is same-origin only.
 * - Responses are JSON, never cached, and can't be framed or sniffed.
 */

export const API_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
  'Referrer-Policy': 'no-referrer',
};

export function json(body: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...API_HEADERS, ...extra } });
}

/** A handler that rejects a method, telling the caller which ones are allowed. */
export function methodNotAllowed(allowed: string[]) {
  return (): Response => json({ error: 'Method not allowed' }, 405, { Allow: allowed.join(', ') });
}
