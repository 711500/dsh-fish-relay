# Changelog

## 2.0.0 — 2026-12-06

- Redesigned as a pure Host-only tool plugin — no UI, no web routes, no client module
- Any open session can call `fish_relay` to relay a message to any other open session
- Message prefix automatically shows the sender's session name (`【来自会话名】`)
- Same-session guard: rejects messages sent from a session to itself
- No auto-resume: closed sessions return `ok: false`
- Config: single `receiverSessionId` for the default target
- Clean package ready for npm & GitHub release

## 1.x — 2026-12-05

- Initial version extracted from dsh-qq-bridge
- Custom sender/receiver labels with settings UI
- Session-picker in the settings panel