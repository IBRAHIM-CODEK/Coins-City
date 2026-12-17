/**
 * GET /api/health
 *
 * A simple status check so you can confirm the backend is deployed and running.
 * It reads nothing from the request and returns no player or server details.
 */
import { json, methodNotAllowed } from './_lib/http';

export function GET(): Response {
  return json({ status: 'ok' });
}

const reject = methodNotAllowed(['GET', 'HEAD']);
export const POST = reject;
export const PUT = reject;
export const PATCH = reject;
export const DELETE = reject;
