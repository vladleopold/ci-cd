# Ubuntu Browser Desktop Runner

Ephemeral Ubuntu 24.04 GitHub Actions desktop for Chromium browser automation and visual QA.

## Included stack

- Xvfb virtual display (`:99`, 1440×900)
- XFCE desktop session
- Playwright-managed Chromium running in headed mode
- x11vnc VNC/RFB server bound to loopback TCP 5900
- noVNC + websockify bound to loopback HTTP 6080
- Screenshot evidence uploaded to Actions artifacts

## Run

The workflow runs on pushes that modify `.github/workflows/linux-browser-desktop.yml` and supports manual `workflow_dispatch`.

Workflow: [Linux Browser Desktop](.github/workflows/linux-browser-desktop.yml)

Latest verified run: [#1](https://github.com/vladleopold/ci-cd/actions/runs/52934375231).

## Evidence

Artifact name: `linux-browser-desktop-evidence`  
Retention: 3 days  
Files: `chromium-browser.png`, `linux-desktop.png`, and startup logs.

The initial run passed: Chromium opened `https://example.com`, the browser screenshot was captured, and VNC/noVNC loopback listeners were verified. The initial full-desktop capture occurred after Chromium had closed; the workflow was then patched to capture the desktop before closing Chromium. That follow-up revision still requires a new Actions run.

## Network and security boundary

VNC and noVNC bind to `127.0.0.1`; the workflow does not expose a public VNC endpoint. The initial VNC smoke instance uses no VNC password only because it is loopback-only and is destroyed with the hosted job. Do not add a public tunnel to this configuration without first enabling VNC authentication and Cloudflare Access.

This is a GitHub-hosted ephemeral runner, not a persistent desktop or self-hosted runner. Its desktop and processes are destroyed at job completion.

## Cloudflare integration

Planned integration belongs in the SA Cloudflare control plane: Worker session API, short-lived session leases, GitHub Actions dispatch/cancel, GitHub OIDC verification, Cloudflare Tunnel and Access-protected noVNC ingress. No Cloudflare Worker, Tunnel, DNS record, or Access application is provisioned by this repository yet.


## Symbiotyc Cloud handoff

The Cloud-owned copy of this capability is staged in [SYMBIOTYC/CLOUD-COMPUTE PR #37](https://github.com/SYMBIOTYC/CLOUD-COMPUTE/pull/37). It uses the workflow `.github/workflows/ubuntu-browser-desktop.yml` and a separate PR smoke workflow without OIDC. The Cloud version is intended to become the platform-owned runner template; this repository remains the prototype and evidence source.

The Cloud runner PR #37 has been merged to `main` after all Linux CI, Bootstrap CI and desktop smoke checks passed. The broker has no deployed endpoint, and no public viewer is available. Do not expose this repository's loopback-only, no-password VNC listener through a public tunnel.

The Cloud platform overview and API boundary are documented in:
- [CLOUD-COMPUTE runner docs](https://github.com/SYMBIOTYC/CLOUD-COMPUTE/tree/main/docs)
- [SYMBIOTYC-CLOUD architecture PR #78](https://github.com/SYMBIOTYC/SYMBIOTYC-CLOUD/pull/78)
- [Public Cloud API Wiki PR #35](https://github.com/SpineAnimator/CLOUD/pull/35)
- [SA-Wiki integration](https://github.com/SpineAnimator/SA-wiki/blob/main/docs/118-linux-browser-desktop-runner-cloudflare-2026-12-31.md)


Latest prototype smoke verification: [run 53013887357](https://github.com/vladleopold/ci-cd/actions/runs/53013887357) — all seven desktop smoke steps passed. This confirms the GitHub-hosted desktop stack only; no broker endpoint or public viewer is active.
