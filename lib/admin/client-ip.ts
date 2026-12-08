// Pure helpers for picking the visitor's IP address in the admin route handlers.
// No imports, so they can be unit-tested with Node's built-in test runner.

const IP_PATTERN = /^[0-9a-fA-F:.]{3,45}$/;
const MAX_HOPS = 10;

/** Parses KILN_TRUSTED_PROXY_HOPS: a whole number from 0 to 10; anything else means 0. */
export function parseTrustedHops(value: string | undefined): number {
  if (!value || !/^\d+$/.test(value.trim())) return 0;
  return Math.min(Number.parseInt(value.trim(), 10), MAX_HOPS);
}

/**
 * Returns the client IP from X-Forwarded-For, counting `hops` entries from the right.
 * Each trusted proxy in front of Next.js appends the address it received the request
 * from, so the entry `hops` places from the right was written by our own proxy, while
 * everything to the left of it can be forged by the visitor.
 * With hops = 0 (no trusted proxy) the header is ignored and null is returned.
 */
export function clientIpFromForwardedFor(header: string | null | undefined, hops: number): string | null {
  if (!header || hops <= 0) return null;
  const entries = header.split(",").map((part) => part.trim()).filter(Boolean);
  if (entries.length < hops) return null;
  const ip = entries[entries.length - hops];
  return IP_PATTERN.test(ip) ? ip : null;
}
