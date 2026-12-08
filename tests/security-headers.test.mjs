import { test } from "node:test";
import assert from "node:assert/strict";
import { contentSecurityPolicy, originOf, securityHeaders } from "../lib/security-headers.ts";

const asMap = (headers) => Object.fromEntries(headers.map((h) => [h.key, h.value]));

test("production headers", () => {
  const h = asMap(securityHeaders({ apiUrl: "https://api.kiln.example/", production: true }));
  assert.equal(h["X-Content-Type-Options"], "nosniff");
  assert.equal(h["Referrer-Policy"], "strict-origin-when-cross-origin");
  assert.equal(h["X-Frame-Options"], "DENY");
  assert.equal(h["Strict-Transport-Security"], "max-age=31536000");
  assert.match(h["Permissions-Policy"], /camera=\(\)/);

  const csp = h["Content-Security-Policy"];
  assert.match(csp, /default-src 'self'/);
  assert.match(csp, /script-src 'self' 'unsafe-inline'(;|$)/);
  assert.doesNotMatch(csp, /unsafe-eval/);
  assert.match(csp, /connect-src 'self' https:\/\/api\.kiln\.example(;|$)/);
  assert.match(csp, /frame-ancestors 'none'/);
  assert.match(csp, /object-src 'none'/);
  assert.match(csp, /base-uri 'self'/);
  assert.match(csp, /form-action 'self'/);
  assert.doesNotMatch(csp, /\bws:/);
});

test("development allows hot reloading and has no HSTS", () => {
  const h = asMap(securityHeaders({ apiUrl: "http://localhost:3001", production: false }));
  assert.equal(h["Strict-Transport-Security"], undefined);
  assert.match(h["Content-Security-Policy"], /script-src 'self' 'unsafe-inline' 'unsafe-eval'/);
  assert.match(h["Content-Security-Policy"], /connect-src 'self' http:\/\/localhost:3001 ws:/);
});

test("the API origin is reduced to scheme, host and port; bad URLs are dropped", () => {
  assert.equal(originOf("http://localhost:3001/api/v1"), "http://localhost:3001");
  assert.equal(originOf("javascript:alert(1)"), null);
  assert.equal(originOf("not a url"), null);
  assert.match(contentSecurityPolicy({ apiUrl: "not a url", production: true }), /connect-src 'self';/);
});

test("Turnstile adds only Cloudflare's script and frame origin", () => {
  const without = contentSecurityPolicy({ apiUrl: "https://api.kiln.example", production: true });
  assert.doesNotMatch(without, /challenges\.cloudflare\.com/);
  assert.doesNotMatch(without, /frame-src/);

  const csp = contentSecurityPolicy({ apiUrl: "https://api.kiln.example", production: true, turnstile: true });
  assert.match(csp, /script-src 'self' 'unsafe-inline' https:\/\/challenges\.cloudflare\.com(;|$)/);
  assert.match(csp, /frame-src https:\/\/challenges\.cloudflare\.com(;|$)/);
  assert.match(csp, /connect-src 'self' https:\/\/api\.kiln\.example(;|$)/);
  assert.match(csp, /frame-ancestors 'none'/);
});

test("without a configured API URL nothing but 'self' may be fetched (no localhost fallback)", () => {
  for (const production of [true, false]) {
    const csp = contentSecurityPolicy({ apiUrl: undefined, production });
    assert.doesNotMatch(csp, /localhost/);
    assert.match(csp, production ? /connect-src 'self';/ : /connect-src 'self' ws:;/);
  }
});
