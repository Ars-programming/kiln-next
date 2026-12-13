import { test } from "node:test";
import assert from "node:assert/strict";
import { markReadIfUnread } from "../lib/admin/auto-read.ts";

const recorder = (result) => {
  const calls = [];
  const fn = async () => {
    calls.push(1);
    if (result instanceof Error) throw result;
    return result;
  };
  return { fn, calls };
};

test("an unread inquiry is marked read once", async () => {
  const { fn, calls } = recorder(true);
  assert.equal(await markReadIfUnread("pending", fn), true);
  assert.equal(calls.length, 1);
});

test("read and archived inquiries are left alone", async () => {
  for (const status of ["read", "archived", "", "unknown"]) {
    const { fn, calls } = recorder(true);
    assert.equal(await markReadIfUnread(status, fn), false, status);
    assert.equal(calls.length, 0, `${status} must not send a request`);
  }
});

test("a failed request does not break the page", async () => {
  assert.equal(await markReadIfUnread("pending", recorder(false).fn), false);
  assert.equal(await markReadIfUnread("pending", recorder(new Error("network")).fn), false);
});
