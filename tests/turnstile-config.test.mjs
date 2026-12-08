import { test } from "node:test";
import assert from "node:assert/strict";
import { TurnstileConfigError, isTestSiteKey, resolveTurnstileSiteKey } from "../lib/turnstile-config.ts";

const build = { productionBuild: true };
const dev = { productionBuild: false };
// Format-valid, made-up key (not a real credential).
const REAL_LOOKING = "0x4AAAAAAAfakeSiteKey01";
// Cloudflare's documented dummy site keys.
const TEST_KEYS = [
  "1x00000000000000000000AA",
  "2x00000000000000000000AB",
  "1x00000000000000000000BB",
  "2x00000000000000000000BB",
  "3x00000000000000000000FF",
];

test("G2: a production build without a site key fails clearly", () => {
  for (const value of [undefined, null, "", "   "]) {
    assert.throws(() => resolveTurnstileSiteKey(value, build), (e) => {
      assert.ok(e instanceof TurnstileConfigError);
      assert.match(e.message, /TURNSTILE_SITE_KEY is not set/);
      return true;
    });
  }
});

test("G1: a production build refuses every Cloudflare test site key", () => {
  for (const key of TEST_KEYS) {
    assert.ok(isTestSiteKey(key), key);
    assert.throws(() => resolveTurnstileSiteKey(key, build), /Cloudflare's test site keys/);
    assert.throws(() => resolveTurnstileSiteKey(` ${key} `, build), /Cloudflare's test site keys/);
  }
  assert.equal(isTestSiteKey(REAL_LOOKING), false);
});

test("a production build accepts a real-looking site key (trimmed)", () => {
  assert.equal(resolveTurnstileSiteKey(` ${REAL_LOOKING} `, build), REAL_LOOKING);
});

test("development: empty turns the check off; test keys only when set explicitly", () => {
  assert.equal(resolveTurnstileSiteKey(undefined, dev), null);
  assert.equal(resolveTurnstileSiteKey("", dev), null);
  for (const key of TEST_KEYS) assert.equal(resolveTurnstileSiteKey(key, dev), key);
  assert.equal(resolveTurnstileSiteKey(REAL_LOOKING, dev), REAL_LOOKING);
});

test("a malformed key fails in every mode and the message never repeats the value", () => {
  for (const value of ["<script>", "short", "has spaces in the middle", "x".repeat(101)]) {
    for (const mode of [build, dev]) {
      assert.throws(() => resolveTurnstileSiteKey(value, mode), (e) => {
        assert.ok(e instanceof TurnstileConfigError);
        assert.match(e.message, /does not look like a Turnstile site key/);
        assert.ok(!e.message.includes(value), "message must not echo the configured value");
        return true;
      });
    }
  }
});
