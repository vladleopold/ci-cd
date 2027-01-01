# Linux Browser Desktop Runner — Prototype

**Legacy prototype.** The canonical organization-owned Runner is now [`SYMBIOTYC/UBUNTU-RUNNER`](https://github.com/SYMBIOTYC/UBUNTU-RUNNER). This repository is retained as the historical source/evidence repository and is no longer trusted by the deployed Browser Session Broker.

## Canonical replacement

- Main Runner: [SYMBIOTYC/UBUNTU-RUNNER](https://github.com/SYMBIOTYC/UBUNTU-RUNNER)
- Desktop workflow: [linux-browser-desktop.yml](https://github.com/SYMBIOTYC/UBUNTU-RUNNER/blob/main/.github/workflows/linux-browser-desktop.yml)
- PR smoke workflow (no OIDC): [linux-browser-desktop-pr.yml](https://github.com/SYMBIOTYC/UBUNTU-RUNNER/blob/main/.github/workflows/linux-browser-desktop-pr.yml)
- Browser Session Broker deployment and exact OIDC identity: [CLOUD-COMPUTE documentation](https://github.com/SYMBIOTYC/CLOUD-COMPUTE/blob/main/docs/browser-session-broker.md)

## Legacy workflow policy

The prototype's `.github/workflows/linux-browser-desktop.yml` is manual-only (`workflow_dispatch`). Its push and scheduled triggers were removed after migration to avoid duplicate runners and untrusted OIDC claims.

The deployed Broker trusts only `SYMBIOTYC/UBUNTU-RUNNER` with its exact repository ID, branch and workflow ref. OIDC tokens from this prototype repository are rejected by design. Do not attempt to restore the old schedule or broaden the Broker trust to this repository.

## Prototype stack

- GitHub-hosted Ubuntu 24.04 ephemeral VM
- Xvfb display `:99` (1440×900) and XFCE
- Playwright-managed headed Chromium
- x11vnc/RFB on loopback `127.0.0.1:5900`
- noVNC/websockify on loopback `127.0.0.1:6080`
- Desktop screenshots and startup logs uploaded as short-retention Actions artifacts

This was a GitHub-hosted ephemeral desktop, not a persistent self-hosted runner. VNC/noVNC were loopback-only; never expose the prototype listener through a public tunnel.

## Historical verification

- [Prototype Broker lifecycle E2E #53115096857](https://github.com/vladleopold/ci-cd/actions/runs/53115096857) — historic test-only session: OIDC seed, two `running` heartbeats, terminal `stopped` state, Chromium and loopback VNC checks. It was executed before migration to the organization-owned Runner identity.
- Current integration and deployment state must be taken from [CLOUD-COMPUTE Browser Session Broker docs](https://github.com/SYMBIOTYC/CLOUD-COMPUTE/blob/main/docs/browser-session-broker.md), not from this prototype README.
