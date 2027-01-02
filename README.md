# Symbiotyc CI/CD — Ubuntu Browser Session Orchestrator

This repository is the master orchestrator for authorized Ubuntu browser sessions. It creates a session in the Cloudflare Browser Session Broker, then dispatches the canonical executor in [SYMBIOTYC/UBUNTU-RUNNER](https://github.com/SYMBIOTYC/UBUNTU-RUNNER).

## Start a browser session

Run the **Ubuntu browser session orchestrator** workflow from the `main` branch using `workflow_dispatch`. The default lifetime is six hours (21,600 seconds); one hour is also available.

The orchestrator authenticates to the Broker with GitHub Actions OIDC. It then creates a short-lived GitHub App installation token and dispatches the Runner workflow. The session UUID is never passed as a workflow input to the Runner and is masked in Actions logs.

## Required GitHub App

Create a dedicated GitHub App for this dispatch path and install it on **only** `SYMBIOTYC/UBUNTU-RUNNER`.

Required permissions:
- Repository metadata: read-only (mandatory GitHub App permission).
- Actions: read and write.

Add these repository Actions secrets in **this** repository (`vladleopold/ci-cd`):
- `SYMBIOTYC_RUNNER_APP_ID`
- `SYMBIOTYC_RUNNER_APP_PRIVATE_KEY`

The private key must remain in GitHub Secrets and must never be pasted into chat or committed. The workflow requests an installation token scoped to the `UBUNTU-RUNNER` repository and only the Actions write permission.

## Trust boundary

The Broker separately pins this exact controller identity:
- Repository: `vladleopold/ci-cd` (repository ID `1309750444`)
- Branch: `refs/heads/main`
- Workflow: `.github/workflows/ubuntu-browser-session.yml`
- OIDC audience: `symbiotyc-browser-session-broker`
- Event: `workflow_dispatch` only

The canonical Runner retains its own independent OIDC identity for claim and heartbeat operations. The orchestrator App token is not sent to the Runner.

## Desktop exposure

The Runner's x11vnc and noVNC listeners must remain bound to loopback only. This orchestrator does not publish VNC or create a public tunnel. Interactive viewing must use a separate authenticated Cloudflare Access-protected WebSocket gateway; until that gateway is verified, a running VM must not be represented as remotely viewable.
