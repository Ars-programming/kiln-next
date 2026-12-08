import { test } from "node:test";
import assert from "node:assert/strict";
import {
  TURNSTILE_ACTION,
  TURNSTILE_SCRIPT_URL,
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
