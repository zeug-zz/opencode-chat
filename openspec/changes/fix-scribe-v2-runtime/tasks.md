# Tasks

## 1. Align the OpenCode V2 client and version contract

- [x] 1.1 Pin `@opencode/client` to exactly `2.6.3`, update the lockfile, reconcile adapter types and calls against the pinned client and installed server, and verify the agent package builds.
- [x] 1.2 Keep `expectedVersion` at `2.6.3` and `stable-v2-forward`, but validate observed server versions against the separate `2.5.0` floor; align the strict CLI parser and tests to accept stable 2.5.x/2.6.x and reject 2.1.x, 1.x, malformed, prerelease, and 3.x versions. Update maintained version references and verify focused version tests plus documentation searches for stale 2.1.x claims.

## 2. Make catalog startup and model selection converge

- [x] 2.1 Extend the activation barrier to check both native default and model list, retry only the null-default/empty-list state within the bounded deadline, and return an explicit empty-catalog result on expiry; verify delayed population, populated-without-default, empty-deadline, and request-error cases in agent tests.
- [x] 2.2 Map relevant provider/model/agent catalog updates to a bounded internal signal, filter workspace locations, debounce host refreshes, and trigger at most one reasoning-review retry after `missing-model`; verify burst coalescing, location filtering, no raw event forwarding, and one-shot retry in focused agent and extension-host tests.
- [x] 2.3 Add a sanitized workspace-scoped model preference store, persist model/variant changes before forwarding them, and restore only catalog-present values through the existing provider message and agent path; verify round-trip, invalid-value handling, per-workspace isolation, and host `setModel`/refresh behavior.
- [x] 2.4 Resolve the webview selection in the specified current/workspace/config/default order and extract configured model values from comment-tolerant `opencode.json`/`opencode.jsonc` with `.jsonc` precedence through the agent package; verify refresh retention, silent missing-model fallback, JSONC parsing, and that recent models do not drive selection.

## 3. Derive MCP tool permissions from Chat toggles

- [x] 3.1 Replace the static MCP research prefix list with patterns derived from selected server preferences using the OpenCode namespace sanitizer; skip empty and case-insensitive `hindsight` namespaces; apply selected patterns to Scout, `chat-research-worker`, and Write; retain `ctx_*` as a standing allowance for native Context Mode plugin tools, while deriving `context-mode_*` only through normal server selection; preserve role denials. Verify selected/unticked, hyphenated and sanitized names, Context Mode plugin/server behavior, Hindsight namespace negatives, and shell/edit/delegation negatives in agent and security tests.
- [x] 3.2 Update `AGENTS.md` and `SECURITY.md` to remove the fixed reviewed-prefix claim and document selected MCPs as untrusted downstream tools; update README wording only if needed. Verify no stale fixed-list claim remains.

## 4. Decouple Hindsight recall from retention

- [x] 4.1 Build the preflight Hindsight integration whenever the approved provider resolves, independent of both retention flags, while keeping preflight hooks and retention patterns off and preserving exact inventory, backend, worker, and retention gates; verify recall with retention disabled and all provider/worker/retention negatives in extension-host and agent tests.

## 5. Add bounded document-text fallback

- [x] 5.1 Review PDF and DOCX extractor candidates for bounded input/output, maintenance, transitive dependency risk, and VSIX bundling; add and pin only approved versions, run the repository security audit workflow, and verify bundling before extractor implementation.
- [x] 5.2 Gate native PDF/DOCX attachments on the selected model's advertised capability and implement bounded host-side text extraction otherwise, with filename headers and localized cannot-read handling; add PDF/DOCX/Markdown fixtures and tests for capable/unsupported models, oversized, corrupt, password-protected, scanned/no-text documents, and the unchanged workspace/Scout boundaries.

## 6. Make nono preflight output-safe

- [x] 6.1 Use bounded, output-discarding process checks for `nono profile show` and `nono --version`; cap parsed `profile list` output at 64 KiB and report `preflight-output-limit` distinctly. Verify successful output above 4 KiB, non-zero exit, timeout, missing executable, safe profile parsing, and over-limit output in resolver tests.

## 7. Run repository integration checks

- [x] 7.1 After focused tests pass, run `pnpm run check`, `pnpm run test:all`, and `pnpm run build`; resolve failures and record the exact results without claiming operator-owned live checks.
