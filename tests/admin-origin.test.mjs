import { test } from "node:test";
import assert from "node:assert/strict";
import { isSameOriginRequest } from "../lib/admin/origin.ts";

const headers = (h) => (name) => h[name] ?? null;
const direct = { siteUrl: "https://www.kiln.test", trustedProxyHops: 0 };
const proxied = { siteUrl: "https://www.kiln.test", trustedProxyHops: 1 };

test("same host as the Host header is accepted", () => {
  assert.equal(isSameOriginRequest(headers({ origin: "http://localhost:3000", host: "localhost:3000" }), direct), true);
  assert.equal(isSameOriginRequest(headers({ origin: "https://www.kiln.test", host: "WWW.Kiln.test" }), direct), true);
});

test("the configured SITE_URL origin is accepted even when a proxy rewrote Host", () => {
  assert.equal(isSameOriginRequest(headers({ origin: "https://www.kiln.test", host: "10.0.0.5:3000" }), direct), true);
  // Scheme and port must match SITE_URL exactly.
  assert.equal(isSameOriginRequest(headers({ origin: "http://www.kiln.test", host: "10.0.0.5:3000" }), direct), false);
  assert.equal(isSameOriginRequest(headers({ origin: "https://www.kiln.test:8443", host: "10.0.0.5:3000" }), direct), false);
});

test("missing, opaque or malformed origins are rejected", () => {
  for (const origin of [undefined, "", "null", "not a url", "file:///etc/passwd", "javascript:alert(1)"]) {
    assert.equal(isSameOriginRequest(headers({ origin, host: "localhost:3000" }), direct), false, String(origin));
  }
});

test("other sites are rejected", () => {
  assert.equal(isSameOriginRequest(headers({ origin: "https://evil.test", host: "www.kiln.test" }), direct), false);
  assert.equal(isSameOriginRequest(headers({ origin: "https://www.kiln.test.evil.test", host: "www.kiln.test" }), direct), false);
  assert.equal(isSameOriginRequest(headers({ origin: "https://evil.test" }), direct), false, "no Host header");
});

test("X-Forwarded-Host is ignored without a trusted proxy (it cannot be used to forge a match)", () => {
  const forged = headers({ origin: "https://evil.test", host: "www.kiln.test", "x-forwarded-host": "evil.test" });
  assert.equal(isSameOriginRequest(forged, direct), false);
});

test("behind a trusted proxy, the first X-Forwarded-Host value is used", () => {
  const viaProxy = headers({ origin: "https://admin.kiln.test", host: "internal:3000", "x-forwarded-host": "admin.kiln.test, internal" });
  assert.equal(isSameOriginRequest(viaProxy, { siteUrl: undefined, trustedProxyHops: 1 }), true);
  const other = headers({ origin: "https://evil.test", host: "internal:3000", "x-forwarded-host": "admin.kiln.test" });
  assert.equal(isSameOriginRequest(other, proxied), false);
});

test("an invalid or missing SITE_URL falls back to the Host comparison only", () => {
  const h = headers({ origin: "https://www.kiln.test", host: "www.kiln.test" });
  assert.equal(isSameOriginRequest(h, { siteUrl: "not a url", trustedProxyHops: 0 }), true);
  assert.equal(isSameOriginRequest(h, { siteUrl: undefined, trustedProxyHops: 0 }), true);
  const rewritten = headers({ origin: "https://www.kiln.test", host: "10.0.0.5:3000" });
  assert.equal(isSameOriginRequest(rewritten, { siteUrl: undefined, trustedProxyHops: 0 }), false);
});
