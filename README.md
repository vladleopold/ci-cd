# SYMBIOTYC CI/CD — Browser Session Runner Wake-up

This repository is a small orchestration adapter. It can wake the canonical desktop Runner immediately, but it is **not** trusted to create Browser Session Broker records.

## Architecture

- **Wake-up adapter:** this repository, `vladleopold/ci-cd`, dispatches the Runner through a narrowly scoped GitHub App installation token.
- **Broker:** Cloudflare Worker `symbiotyc-browser-session-broker` owns the session queue and lifecycle records.
- **Trusted executor:** [`SYMBIOTYC/UBUNTU-RUNNER`](https://github.com/SYMBIOTYC/UBUNTU-RUNNER) is the only repository whose GitHub Actions OIDC identity is accepted by the deployed Broker.
- **Compute policy and storage:** [`SYMBIOTYC/CLOUD-COMPUTE`](https://github.com/SYMBIOTYC/CLOUD-COMPUTE).

## Wake the Runner

Run [Browser Session Runner Wake-up](.github/workflows/browser-session-controller.yml) manually.

The workflow:
1. Mints a short-lived GitHub App installation token restricted to `SYMBIOTYC/UBUNTU-RUNNER` with `Actions: write`.
2. Dispatches `linux-browser-desktop.yml` on the Runner's `main` branch with `oidc_probe=true`.
3. The Runner claims the oldest queued session directly from the Broker using its own pinned OIDC identity. If the queue is empty, it completes the OIDC probe without launching a desktop.

This provides an immediate Runner wake-up rather than waiting for the scheduled poll. It does **not** create a session, change its TTL, or pass a session UUID through GitHub Actions inputs.

## Session creation status

The deployed Broker API contract is:

- `POST /v1/browser-sessions` — enqueue a session.
- `POST /v1/browser-sessions/claim` — claim the oldest queued session using the canonical Runner OIDC identity.

There is no `/v1/browser-sessions/controller` route in the deployed contract. The deployed Worker accepts only the pinned `SYMBIOTYC/UBUNTU-RUNNER` OIDC identity for Runner operations; this repository is intentionally not trusted by the Broker.

Public session creation is currently disabled. Requests to `POST /v1/browser-sessions` return `503 session_creation_disabled` until the website has verified user identity and server-side admission / abuse controls. Do not enable public creation or broaden Broker OIDC trust as a workaround.

The remaining product blocker is the authenticated website-to-Broker admission path. It must create bounded queue records server-side, enforce identity and quotas, and keep the public creation gate fail-closed until that work is deployed and verified.

## GitHub App configuration

Set repository Actions secrets:
- `SYMBIOTYC_RUNNER_APP_ID`
- `SYMBIOTYC_RUNNER_APP_PRIVATE_KEY`

The App must be installed only on `SYMBIOTYC/UBUNTU-RUNNER` and have `Actions: write` permission (plus GitHub's required metadata read access). The private key is consumed by `actions/create-github-app-token`; no PAT or long-lived installation token is stored in this repository.

## Security boundaries

- The wake-up adapter does not request a Broker OIDC token and cannot create Broker sessions.
- The Broker pins the Runner repository ID, organization ID, branch, workflow ref, issuer, audience and immutable subject.
- Never broaden the Broker trust policy to this historical prototype to make the controller workflow pass.
- Session UUIDs are bearer capabilities. Never print them in logs, summaries, analytics or public issues.
- VNC and noVNC listeners remain loopback-only. Remote viewing requires a separately authenticated WebSocket gateway and Cloudflare Access.

## Canonical executor

[`SYMBIOTYC/UBUNTU-RUNNER`](https://github.com/SYMBIOTYC/UBUNTU-RUNNER) owns desktop startup, browser execution, queue claiming and session heartbeats. This repository owns only the manual wake-up dispatch.
