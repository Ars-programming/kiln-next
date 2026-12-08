import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { submitInquiry } from "../lib/api.ts";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

function respond(status, body, headers = {}) {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init });
    return new Response(body === undefined ? null : JSON.stringify(body), { status, headers });
  };
  return calls;
}

const payload = { name: "Jane", email: "jane@example.com", message: "Hello there, a project.", started_at: 1, turnstile_token: "tok" };

test("sends the Turnstile token with the inquiry and treats 201 as success", async () => {
  const calls = respond(201, { data: { status: "received" } });
  assert.deepEqual(await submitInquiry(payload), { ok: true });
  assert.match(calls[0].url, /\/api\/v1\/inquiries$/);
  assert.equal(JSON.parse(calls[0].init.body).turnstile_token, "tok");
});

test("a rejected security check is reported as verification, not as field errors", async () => {
  respond(422, { error: { code: "verification_failed", message: "x" } });
  assert.deepEqual(await submitInquiry(payload), { ok: false, kind: "verification" });
});

test("Cloudflare being unavailable is reported separately", async () => {
  respond(503, { error: { code: "verification_unavailable", message: "x" } });
  assert.deepEqual(await submitInquiry(payload), { ok: false, kind: "verification_unavailable" });
  respond(503, { error: { code: "other" } });
  assert.deepEqual(await submitInquiry(payload), { ok: false, kind: "server", status: 503 });
});

test("field errors, rate limits and network failures keep their existing handling", async () => {
  respond(422, { error: { code: "validation_failed", message: "Some fields are invalid.", details: { email: ["bad"] } } });
  const v = await submitInquiry(payload);
  assert.equal(v.kind, "validation");
  assert.deepEqual(v.fields, { email: ["bad"] });

  respond(429, { error: { code: "rate_limited" } }, { "Retry-After": "600" });
  assert.deepEqual(await submitInquiry(payload), { ok: false, kind: "rate_limited", retryAfter: 600 });

  globalThis.fetch = async () => {
    throw new TypeError("network down");
  };
  assert.deepEqual(await submitInquiry(payload), { ok: false, kind: "network" });
});
