import type { AskRequest, AskResponse } from '../../shared/api.types';
import { ASK_TIMEOUT_MS, HEALTH_TIMEOUT_MS } from '../utils/constants';

export async function checkHealth(timeoutMs = HEALTH_TIMEOUT_MS): Promise<boolean> {
  try {
    const r = await fetch('/api/health', { cache: 'no-store', signal: AbortSignal.timeout(timeoutMs) });
    return r.ok && (await r.json()).ok === true;
  } catch {
    return false;
  }
}

export async function askServer(req: AskRequest, timeoutMs = ASK_TIMEOUT_MS): Promise<AskResponse> {
  const r = await fetch('/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!r.ok) throw new Error(`ask failed: ${r.status}`);
  return r.json();
}
