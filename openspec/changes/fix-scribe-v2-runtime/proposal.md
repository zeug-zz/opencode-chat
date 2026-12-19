# Proposal

## Why

Several Scribe V2 paths do not yet match the installed OpenCode runtime or the
settings the UI presents: selected MCPs can remain unusable, Hindsight recall
depends on retention settings, some attachments are unreadable by the selected
model, model choice is lost, and nono preflight can fail on harmless output
volume. Aligning the client with installed OpenCode 2.6.3 and fixing these
runtime gaps makes the advertised Chat and Write workflows usable without
weakening their existing boundaries.

## What Changes

- Derive MCP tool permissions from the user's selected server toggles for
  Scout, `chat-research-worker`, and Build-backed Write, while preserving
  shell, edit, delegation, and unselected-server denials.
- Make approved Hindsight recall discovery independent of both retention
  settings; keep retention operations and lifecycle behavior under their
  existing opt-in and backend gates.
- Preserve native file attachments when the selected model supports them and
  provide bounded host-side text extraction otherwise. Scanned PDFs without
  extractable text receive a clear cannot-read message; OCR is not added.
- Persist the selected model and optional variant per workspace, preserve a
  valid current selection through provider refreshes, and handle the server's
  asynchronous model-catalog startup.
- Make nono preflight independent of ignored command output size while keeping
  profile-list parsing bounded and diagnostics explicit.
- Pin `@opencode/client` and the production `expectedVersion` to `2.6.3`;
  retain `stable-v2-forward` with a `2.5.0` stable-V2 compatibility floor.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `chat-mcp-settings`: Extend server-toggle behavior to govern MCP tool
  availability for each research role, not only connection state.
- `hindsight-companion-tools`: Make recall inventory and permissions
  independent of retention preferences without widening retention authority.
- `custom-editor-file-attachments`: Keep the existing attachment path usable
  when a model lacks native PDF or document input.
- `model-selector`: Persist workspace model choice and tolerate asynchronous
  provider-catalog readiness.
- `nono-companion-launch-backend`: Bound nono preflight and define the
  supported stable OpenCode V2 launch range.

## Scope and Non-Goals

This change covers the five capabilities above and the version alignment
required for their implementation. It does not loosen existing sandbox,
Scout/worker edit, shell, delegation, or Hindsight retention boundaries; add
OCR; change the attachment protocol or workspace access; or alter independent
TUI behavior.

Operator-owned changes to files or binaries outside the repository, and
orchestrator-run live verification, are recorded as design notes rather than
builder tasks. The follow-up note to `migrate-scribe-opencode-v2` is not part of
this change.

## Impact

Implementation is expected in the OpenCode agent package, VS Code extension
host, webview model-selection flow, focused agent/extension-host/webview tests,
and security documentation for selected MCP trust boundaries. The OpenCode
client dependency and lockfile will change. The independent TUI and external
Hindsight/nono configuration remain operator-owned and unchanged by builders.
