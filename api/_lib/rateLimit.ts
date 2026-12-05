const WINDOW_MS = 60_000;
const LIMIT = 10; // questions per minute per IP: far above what one farmer asks
const MAX_TRACKED = 5_000;

const hits = new Map<string, number[]>();

// ponytail: in-memory, per function instance; a cold start or a second instance starts fresh.
// Move to a shared store (Upstash Redis or Vercel KV) if scripted abuse gets past this.
export function allow(ip: string, now = Date.now()): boolean {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  const ok = recent.length < LIMIT;
  if (ok) recent.push(now);
  if (hits.size >= MAX_TRACKED && !hits.has(ip)) hits.clear(); // bound memory
  hits.set(ip, recent);
  return ok;
}

/** First address in x-forwarded-for (set by Vercel's edge), else a shared bucket. */
export function clientIp(headers: Record<string, string | string[] | undefined> = {}): string {
  const xff = headers['x-forwarded-for'];
  return (Array.isArray(xff) ? xff[0] : xff)?.split(',')[0].trim() || 'unknown';
}
