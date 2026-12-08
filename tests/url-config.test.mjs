import { test } from "node:test";
import assert from "node:assert/strict";
import { DEV_DEFAULTS, UrlConfigError, resolveUrl } from "../lib/url-config.ts";

const prod = { production: true };
const dev = { production: false };
const NAMES = ["NEXT_PUBLIC_API_URL", "KILN_API_URL", "SITE_URL"];

test("production: a missing URL is a clear error, never a silent localhost fallback", () => {
  for (const name of NAMES) {
    for (const value of [undefined, null, "", "   "]) {
      assert.throws(() => resolveUrl(name, value, prod), (e) => {
        assert.ok(e instanceof UrlConfigError);
        assert.equal(e.message, `${name} is not set. It is required in production; see README.md.`);
        return true;
      });
    }
  }
});

test("development: a missing URL uses the local default", () => {
  assert.equal(resolveUrl("NEXT_PUBLIC_API_URL", undefined, dev), "http://localhost:3001");
  assert.equal(resolveUrl("KILN_API_URL", "", dev), "http://localhost:3001");
  assert.equal(resolveUrl("SITE_URL", "  ", dev), "http://localhost:3000");
  assert.deepEqual(Object.keys(DEV_DEFAULTS).sort(), [...NAMES].sort());
});

test("invalid URLs are rejected in every mode, without echoing the value", () => {
  const bad = [
    "api.example.com",
    "not a url",
    "ftp://api.example.com",
    "javascript:alert(1)",
    "https://user:secret@api.example.com",
    "https://api.example.com/?debug=1",
    "https://api.example.com/#x",
  ];
  for (const value of bad) {
    for (const mode of [prod, dev]) {
      assert.throws(() => resolveUrl("NEXT_PUBLIC_API_URL", value, mode), (e) => {
        assert.ok(e instanceof UrlConfigError, value);
        assert.match(e.message, /^NEXT_PUBLIC_API_URL /);
        assert.ok(!e.message.includes(value), `message must not repeat ${value}`);
        assert.ok(!e.message.includes("secret"), "credentials must never appear in errors");
        return true;
      });
    }
  }
});

test("production requires https, except an explicitly set loopback address", () => {
  assert.throws(() => resolveUrl("KILN_API_URL", "http://api.example.com", prod), /must use https in production/);
  assert.equal(resolveUrl("KILN_API_URL", "http://api.example.com", dev), "http://api.example.com");
  assert.equal(resolveUrl("KILN_API_URL", "http://localhost:3001", prod), "http://localhost:3001");
  assert.equal(resolveUrl("KILN_API_URL", "http://127.0.0.1:3001", prod), "http://127.0.0.1:3001");
  assert.equal(resolveUrl("KILN_API_URL", "http://[::1]:3001", prod), "http://[::1]:3001");
});

test("valid URLs are normalized: no trailing slash, path kept, default port dropped", () => {
  assert.equal(resolveUrl("NEXT_PUBLIC_API_URL", " https://api.example.com/ ", prod), "https://api.example.com");
  assert.equal(resolveUrl("NEXT_PUBLIC_API_URL", "https://API.example.com:443", prod), "https://api.example.com");
  assert.equal(resolveUrl("NEXT_PUBLIC_API_URL", "https://example.com/kiln-api//", prod), "https://example.com/kiln-api");
  assert.equal(resolveUrl("SITE_URL", "https://www.example.com", prod), "https://www.example.com");
  assert.equal(resolveUrl("NEXT_PUBLIC_API_URL", "https://api.example.com:8443", prod), "https://api.example.com:8443");
});
