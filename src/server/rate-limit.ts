/**
 * Einfaches In-Memory-Rate-Limiting (feste Zeitfenster).
 * Schlüssel sind gesalzene Hashes – IP-Adressen werden weder gespeichert noch protokolliert.
 * Das Salz wird bei jedem Serverstart neu erzeugt.
 */
import { createHash, randomBytes } from "node:crypto";

interface Bucket {
  count: number;
  resetAt: number;
}

const g = globalThis as unknown as { __daltonRate?: { salt: Buffer; buckets: Map<string, Bucket> } };
function state() {
  g.__daltonRate ??= { salt: randomBytes(16), buckets: new Map() };
  return g.__daltonRate;
}

export function anonymizeKey(raw: string): string {
  return createHash("sha256").update(state().salt).update(raw).digest("base64url").slice(0, 22);
}

/** @returns true, wenn die Anfrage erlaubt ist */
export function hit(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  const { buckets } = state();
  const b = buckets.get(key);
  if (!b || b.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  b.count += 1;
  return b.count <= limit;
}

export function peek(key: string, now = Date.now()): number {
  const b = state().buckets.get(key);
  return b && b.resetAt > now ? b.count : 0;
}

export function resetKey(key: string) {
  state().buckets.delete(key);
}

export function sweepRateLimits(now = Date.now()) {
  for (const [k, b] of state().buckets) if (b.resetAt <= now) state().buckets.delete(k);
}
