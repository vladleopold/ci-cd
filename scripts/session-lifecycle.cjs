const ACTIVE_STATES = new Set(["queued", "starting", "running"]);

function sessionLifecycleAction(session) {
  if (!session || session.status === "stopping") {
    return session?.status === "stopping" ? "stop" : "exit";
  }
  return ACTIVE_STATES.has(session.status) ? "continue" : "exit";
}

module.exports = { sessionLifecycleAction };
