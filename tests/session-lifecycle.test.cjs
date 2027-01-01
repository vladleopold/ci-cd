const test = require("node:test");
const assert = require("node:assert/strict");
const { sessionLifecycleAction } = require("../scripts/session-lifecycle.cjs");

test("requests a final stopped heartbeat only for an explicit stop request", () => {
  assert.equal(sessionLifecycleAction({ status: "stopping" }), "stop");
});

test("does not send a heartbeat after the broker has already made a session terminal", () => {
  assert.equal(sessionLifecycleAction({ status: "stopped" }), "exit");
  assert.equal(sessionLifecycleAction({ status: "failed" }), "exit");
  assert.equal(sessionLifecycleAction(null), "exit");
});

test("keeps polling while a session is queued, starting, or running", () => {
  assert.equal(sessionLifecycleAction({ status: "queued" }), "continue");
  assert.equal(sessionLifecycleAction({ status: "starting" }), "continue");
  assert.equal(sessionLifecycleAction({ status: "running" }), "continue");
});

test("fails closed for unknown session states", () => {
  assert.equal(sessionLifecycleAction({ status: "unexpected" }), "exit");
});
