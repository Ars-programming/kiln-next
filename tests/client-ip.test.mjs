import { test } from "node:test";
import assert from "node:assert/strict";
import { clientIpFromForwardedFor, parseTrustedHops } from "../lib/admin/client-ip.ts";

test("without trusted proxies the visitor's X-Forwarded-For is ignored", () => {
  assert.equal(clientIpFromForwardedFor("203.0.113.7", 0), null);
  assert.equal(clientIpFromForwardedFor("1.2.3.4, 203.0.113.7", 0), null);
});

test("with one trusted proxy the right-most entry is used", () => {
  assert.equal(clientIpFromForwardedFor("203.0.113.7", 1), "203.0.113.7");
  // A forged left-hand entry cannot replace the address our proxy appended.
  assert.equal(clientIpFromForwardedFor("6.6.6.6, 203.0.113.7", 1), "203.0.113.7");
  assert.equal(clientIpFromForwardedFor("6.6.6.6,203.0.113.7", 1), "203.0.113.7");
});

test("with two trusted proxies the second entry from the right is used", () => {
  assert.equal(clientIpFromForwardedFor("6.6.6.6, 203.0.113.7, 10.0.0.2", 2), "203.0.113.7");
  assert.equal(clientIpFromForwardedFor("10.0.0.2", 2), null);
});

test("IPv6 is accepted; junk and missing headers are rejected", () => {
  assert.equal(clientIpFromForwardedFor("2001:db8::1", 1), "2001:db8::1");
  assert.equal(clientIpFromForwardedFor("not-an-ip", 1), null);
  assert.equal(clientIpFromForwardedFor("<script>", 1), null);
  assert.equal(clientIpFromForwardedFor("", 1), null);
  assert.equal(clientIpFromForwardedFor(null, 1), null);
  assert.equal(clientIpFromForwardedFor(undefined, 1), null);
});

test("KILN_TRUSTED_PROXY_HOPS parsing", () => {
  assert.equal(parseTrustedHops(undefined), 0);
  assert.equal(parseTrustedHops(""), 0);
  assert.equal(parseTrustedHops("1"), 1);
  assert.equal(parseTrustedHops(" 2 "), 2);
  assert.equal(parseTrustedHops("-1"), 0);
  assert.equal(parseTrustedHops("abc"), 0);
  assert.equal(parseTrustedHops("99"), 10);
});
