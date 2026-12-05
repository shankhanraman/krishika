// Minimal request/response shapes of Vercel's Node.js runtime (avoids a dependency on @vercel/node).
export interface Req {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
}
export interface Res {
  status(code: number): Res;
  json(body: unknown): void;
  setHeader(name: string, value: string): void;
}

export function sendError(res: Res, status: number, error: string): void {
  res.setHeader('Cache-Control', 'no-store');
  res.status(status).json({ error });
}
