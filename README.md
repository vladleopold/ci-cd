# SYMBIOTYC CI/CD — Browser Session Control Plane

This repository is the master orchestrator for browser desktop sessions. It creates authenticated session requests and coordinates the lifecycle contract with the organization-owned executor.

## Architecture

- **Controller:** this repository, `vladleopold/ci-cd`, authenticates to the Broker with a dedicated GitHub Actions OIDC identity.
- **Broker:** Cloudflare Worker `symbiotyc-browser-session-broker` validates controller and Runner identities separately and stores bounded session state in a SQLite-backed Durable Object.
- **Executor:** [SYMBIOTYC/UBUNTU-RUNNER](https://github.com/SYMBIOTYC/UBUNTU-RUNNER) claims queued work and runs the ephemeral Ubuntu desktop.
- **Compute policy and storage:** [SYMBIOTYC/CLOUD-COMPUTE](https://github.com/SYMBIOTYC/CLOUD-COMPUTE).

## Start a session

Run [Browser Session Controller](.github/workflows/browser-session-controller.yml) with a TTL between 60 and 3600 seconds. The workflow requests a short-lived GitHub OIDC token and calls:

```
POST /v1/browser-sessions/controller
```

No PAT or static bearer token is used. The session request is idempotent per workflow run.

## GitHub App setup

Configure repository Actions secrets `SYMBIOTYC_RUNNER_APP_ID` and `SYMBIOTYC_RUNNER_APP_PRIVATE_KEY` in this repository. The GitHub App must be installed on the `SYMBIOTYC` owner and restricted to `UBUNTU-RUNNER`, with only `Actions: write` permission. The workflow mints a short-lived installation token via `actions/create-github-app-token`; it does not use a PAT. Until these two secrets and the matching App installation are configured, the dispatch step fails closed.

## Executor hand-off limitation

The Runner currently claims queued sessions from its five-minute scheduled workflow. This means session creation is authenticated and queued, but start latency is not immediate. On-demand cross-repository dispatch requires a narrowly scoped GitHub App installation credential; none is assumed or embedded in this repository. Do not expose raw VNC/noVNC listeners or add a public tunnel as a shortcut.

## Security boundaries

- Controller and Runner use different OIDC audiences, repository identities and workflow refs.
- Broker controller creation remains disabled until its production identity bindings are verified.
- Public unauthenticated creation remains disabled.
- Session UUIDs are bearer capabilities: never print them in logs, summaries, analytics or public issues.
- Desktop VNC and noVNC listeners remain loopback-only. Remote viewing requires a separately authenticated WebSocket gateway and Cloudflare Access.

## Canonical executor

[SYMBIOTYC/UBUNTU-RUNNER](https://github.com/SYMBIOTYC/UBUNTU-RUNNER) is the only desktop executor. This repository owns orchestration, not the desktop implementation.
