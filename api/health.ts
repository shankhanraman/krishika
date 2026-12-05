import type { Req, Res } from './_lib/errors.js';

/** GET /api/health: the app's online check. */
export default function handler(_req: Req, res: Res): void {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ ok: true });
}
