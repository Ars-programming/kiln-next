import { test } from "node:test";
import assert from "node:assert/strict";
import {
  LOAD_TIMEOUT_MS,
  TURNSTILE_ACTION,
  TURNSTILE_SCRIPT_URL,
  loadTurnstile,
  missingTokenMessage,
  securityCheckFailed,
  statusAfterLoadTimeout,
  widgetSize,
} from "../lib/turnstile.ts";

test("official explicit-render script and the action the backend expects", () => {
  assert.equal(TURNSTILE_SCRIPT_URL, "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit");
  assert.equal(TURNSTILE_ACTION, "contact");
});

test("widget is flexible from 300px, compact on narrower containers", () => {
  assert.equal(widgetSize(300), "flexible");
  assert.equal(widgetSize(520), "flexible");
  assert.equal(widgetSize(299), "compact");
  assert.equal(widgetSize(0), "compact");
});

const EMAIL = "studio@example.com";

test("error and unavailable count as failed; loading, interactive and ready do not", () => {
  assert.equal(securityCheckFailed("error"), true);
  assert.equal(securityCheckFailed("unavailable"), true);
  for (const status of ["loading", "interactive", "ready"]) assert.equal(securityCheckFailed(status), false, status);
});

test("a widget still loading after the timeout becomes unavailable; other states are kept", () => {
  assert.ok(LOAD_TIMEOUT_MS >= 10_000, "give slow connections time before showing the fallback");
  assert.equal(statusAfterLoadTimeout("loading"), "unavailable");
  for (const status of ["interactive", "ready", "error", "unavailable"]) assert.equal(statusAfterLoadTimeout(status), status);
});

test("pressing Send without a token: the email fallback only when the check failed", () => {
  for (const status of ["error", "unavailable"]) {
    const message = missingTokenMessage(status, EMAIL);
    assert.match(message, /security check is unavailable/);
    assert.ok(message.includes(EMAIL), status);
  }
  for (const status of ["loading", "interactive", "ready"]) {
    assert.equal(missingTokenMessage(status, EMAIL), "Please complete the security check above the button.");
  }
});

test("a Cloudflare script that fails to load rejects (fallback shown) and can be retried", async () => {
  const appended = [];
  globalThis.window = {};
  globalThis.document = {
    createElement: () => ({}),
    head: { appendChild: (el) => appended.push(el) },
  };
  try {
    const first = loadTurnstile();
    assert.equal(appended.length, 1);
    assert.equal(appended[0].src, TURNSTILE_SCRIPT_URL);
    appended[0].onerror();
    await assert.rejects(first, /failed to load/);

    // A loaded script without the turnstile object is also a failure.
    const second = loadTurnstile();
    assert.equal(appended.length, 2, "a new attempt adds the script again");
    appended[1].onload();
    await assert.rejects(second, /turnstile missing/);

    const api = { render: () => "id", reset() {}, remove() {} };
    const third = loadTurnstile();
    globalThis.window.turnstile = api;
    appended[2].onload();
    assert.equal(await third, api);
  } finally {
    delete globalThis.window;
    delete globalThis.document;
  }
});
