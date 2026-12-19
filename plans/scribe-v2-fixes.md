# Scribe V2: MCP tools follow the Gear-panel toggles

Status: draft for review (non-authoritative until implemented; see AGENTS.md doc precedence).

## Problem

With `pdf-reader` ticked in the Scribe settings (Gear panel), Chat still reports the tool is unavailable.

Findings, from code only (no live run yet):

- `buildMcpOverlay` (`packages/agents/opencode/src/mcp-overlay.ts:10-20`) sets `disabled = prefs[name] !== true`. Ticking a server therefore starts it.
- Tool *permission* is a separate, static layer. `REVIEWED_RESEARCH_TOOL_PATTERNS` (`packages/agents/opencode/src/opencode-agent.ts:728`) is `["firecrawl_*", "context-mode_*", "paper-search_*", "ctx_*"]`. It has no `pdf-reader_*` or `brave-search_*`, so those servers start but their tools are denied (`DENY_ALL_PERMISSION` plus allowlist).
- v1 had the same fixed list (v1 `opencode-agent.ts:156-159`), so `pdf-reader` was never in it. How it worked in v1 is untraced (possibly TUI config or the default agent).
- Regression in V2: `build` (Write) gets no MCP patterns at all (`opencode-agent.ts:~799`), so Write cannot call Firecrawl, paper-search or context-mode.
- Hindsight uses a separate path (`hindsightPermissions`). Whether it reaches Scribe in practice is unverified.
- README (`README.md:105`) advertises PDF Reader and Brave Search as per-server Gear toggles, which overpromises today.

## Goal

Ticking an MCP server in the Gear panel is the only step. Its tools become callable by Scout, `chat-research-worker` and Write with no list to maintain and no dev-agent or workspace changes.

## Plan

1. **Derive patterns from toggles.**
   - Replace the static `REVIEWED_RESEARCH_TOOL_PATTERNS` with a function taking the same `prefs` map as `buildMcpOverlay`.
   - For each ticked server return `<server>_*` (using the real tool-name prefix, see step 4). Keep `ctx_*` for context-mode's native Code Mode name.
   - Unticked servers get nothing. Servers added to `opencode.json` later work as soon as they are ticked.
2. **Apply to all research roles.** Scout, `chat-research-worker`, and Write (`build`). Hindsight keeps `hindsightPermissions`.
3. **Keep unrelated denials.** Shell/process, Scout and worker edit, and arbitrary delegation stay denied. Write remains workspace-scoped for edits with no agent-level Bash or task execution.
4. **Confirm the tool prefix.** Run a live `pdf-reader` call and check the Output → OpenCode Scribe log and tool IDs. If OpenCode sanitizes server names (e.g. hyphen to underscore), match that normalization in the pattern function.
5. **Tests and docs.**
   - Update fixed-list assertions in `packages/agents/opencode/src/__tests__/opencode-agent.test.ts` (~`:2021`, `:2158`) and `packages/platforms/vscode/src/__tests__/vibefeld-security-negatives.test.ts` (~`:930-991`) to: ticked server's tools allowed, unticked denied.
   - Add negative tests: shell, Scout edit and arbitrary delegation remain denied; an unticked server's tools are denied.
   - Update `AGENTS.md` and `SECURITY.md` to drop the fixed "reviewed" MCP list claim and state that selected servers remain untrusted downstream boundaries. Update README if wording changes.
6. **Verify.** `pnpm run check`, `pnpm run test:all`, `pnpm run build`. Then a live run with `pdf-reader` and `brave-search` ticked in both Chat and Write, and a check that Hindsight tools reach Scribe.

## Open questions

- Is security review sign-off needed given the AGENTS.md invariant on reviewed MCP prefixes? (You indicated you accept the tradeoff; this plan records it explicitly in the docs.)
- Should Write get all ticked servers, or only research ones? Plan assumes all ticked servers.
- What was the v1 path that made PDF Reader work, if it did? Worth tracing to avoid a second regression.

## Out of scope

Loosening shell, Scout-edit, or delegation denials.

---

# Scribe V2: Hindsight recall missing when memory retention is off

Status: draft for review (non-authoritative until implemented; see AGENTS.md doc precedence).

## Problem

Scribe reports no live Hindsight tool, even though Hindsight is healthy on the host (bank `coding-agent::opencode-chat`, synced). Scribe's tool catalog shows only Firecrawl, paper-search and `ctx_*`.

Findings, from code only (no live reproduction yet, so this is a strong hypothesis):

- `packages/platforms/vscode/src/extension.ts:~455-464` builds the preflight `activeHindsightCompanionIntegration` only when `hindsightResolution && (policy.automaticSessionRetention || policy.enabled)`. With default retention-off settings it is `undefined` even when the plugin resolved.
- `OpenCodeAgent.recordLaunchedHindsightPlugin()` (`opencode-agent.ts:~1634`) sets `launchedHindsightPlugin` only from that integration.
- `getToolIds()` (`opencode-agent.ts:~3915-3919`) returns `[]` when `launchedHindsightPlugin` is unset, without calling `plugin.list`.
- The status then falls back to `noHindsightProviderStatus()`, so no Hindsight permissions reach Scout or Build.
- The gate predates V2 (present in `8785b3a^`). v1 `getToolIds()` presumably read the server tool list, which included inherited global-config plugins, so the gate did not matter. V2 has no tool catalog and relies on the plugin list, which exposes the gate.

Other possible causes to rule out:

- `resolveHindsightPlugin` returns `undefined` or throws (no approved `@vectorize-io/hindsight-coding-agents` entry in the effective config, or package metadata unreadable). **Confirmed live on 2026-12-17 for the current setup:** the configured plugin is a no-`package.json` shim; see the "Startup catalog race…" section below, finding C and Plan step 1.
- Recall needs all three of `hindsight_search_knowledge_pages`, `hindsight_list_knowledge_pages`, `hindsight_read_knowledge_page`; a missing one exposes nothing.
- In the plugin-free sandbox fallback only recall is allowed, and Scribe sees no recall either.
- Scribe's "Supermemory" remark comes from workspace guidance, not this wiring.

## Goal

With Hindsight installed and approved, Scout and Write get recall tools regardless of retention settings. Retention (explicit and automatic) stays opt-in and confirmation-gated.

## Plan

1. **Confirm first** (per "diagnose before RC"). Check the Scribe memory-provider status in the UI/diagnostics, the retention settings, whether the effective OpenCode config lists the approved plugin, and the native server log. Capture a `hindsightResolution` result and a `getToolIds` result before changing code.
2. **Fix the gate.** Build the preflight integration whenever `hindsightResolution` exists, independent of retention policy. The preflight keeps `HINDSIGHT_DISABLE_HOOKS=1` and empty `toolPatterns`. Retention policy then controls only retention permissions and lifecycle inside `buildHindsightCompanionIntegration`.
3. **Keep boundaries.** The research worker never gets Hindsight. Retention tools stay confirmation-gated. No fallback preserves Hindsight permissions beyond recall. No edits to the user's global `opencode.json`.
4. **Tests.**
   - Extension-host: resolution present and retention off yields a preflight integration, a populated tool inventory, and recall `toolPatterns`.
   - Negatives: no resolution gives no Hindsight permissions; research worker has none; retention-off grants no retention tools; hooks stay disabled in preflight.
   - Keep existing `getToolIds` tests in `opencode-agent.test.ts`.
5. **Verify.** `pnpm run check`, `pnpm run test:all`, `pnpm run build`. Then a fresh Scribe window: ask Chat to confirm Hindsight and list knowledge pages; repeat in Write.
6. **Close the migration gap.** Task 1.4b's Hindsight injection and lifecycle gates were left unverified. Record the miss in the OpenSpec change `migrate-scribe-opencode-v2`, and add a Hindsight correction note after the fix is confirmed.

## Open questions

- Does the live diagnosis match the gate hypothesis, or is resolution failing earlier?
- Should recall be available when automatic retention is on but explicit retention is off (and vice versa)? Plan assumes recall is independent of both.
- Interaction with the MCP-toggle fix above: Hindsight keeps its own `hindsightPermissions` path, so the two changes should not overlap, but verify together.

## Out of scope

Enabling retention by default; loosening shell, Scout-edit, or delegation denials.

---

# Scribe V2: Attached PDF/docx unreadable on models without native support

Status: draft for review (non-authoritative until implemented; see AGENTS.md doc precedence).

## Problem

Attaching a PDF (and likely docx) works in v1 but fails in V2 on some models. Scribe on DeepSeek reported `Cannot read "<file>.pdf" (this model does not support pdf input)`, then fell back to reading an `opencode://tool-result/attachment-1.pdf` reference, which was denied by `external_directory`.

Findings, from code and model output only (no live run yet):

- v1 (`8785b3a^`) sent every attachment as `{type:"file", mime:"text/plain", url:"file://..."}`, so the server's Read tool produced text for any model.
- V2 (`opencode-agent.ts:~2738-2741`) sends `{uri, name}` with no MIME type. The native server picks the MIME type and attaches the bytes as a native file part (`mappers.ts:~221`). A model without PDF input rejects it.
- The `external_directory` denial is a downstream side effect of the model's fallback, not the cause. It is correct sandbox behaviour.
- `v2-attachments.integration.test.ts` covers only `text/plain` and `image/png`, so the regression went unnoticed.
- Unverified: whether the native server falls back to text when a model lacks the modality (the DeepSeek error suggests not), and whether docx fails the same way.

## Goal

Attaching a PDF, docx, md or text file works on any model. Native parts are used only where the model accepts them; otherwise the host supplies extracted text.

## Plan

1. **Confirm first** (per "diagnose before RC"). Attach the same PDF and a docx in a Haiku session and a DeepSeek session. Check the native server log and stored message parts.
2. **Choose the path by model capability.** Use `models[].attachment` and the input modalities mapped at `mappers.ts:~1565-1583`.
   - Model accepts the type: send the native part as now.
   - Otherwise: extract text on the host and send it as a text attachment with a filename header.
   - Extraction fails or the PDF is a scan with no text: show a clear message in the UI before sending.
3. **Host-side extractor.** Add a bounded extractor in the extension host (not the SDK package boundary) using a vetted dependency, for example `pdf-parse` for PDF and `mammoth` for docx.
   - Enforce size and output-length limits; reject oversized input.
   - Redacted, bounded diagnostics only; never log file contents or paths beyond the file name.
   - Pin versions and run the repo security audit workflow on the new dependencies.
4. **Keep md and plain text as they are.** They already work.
5. **Tests.**
   - Add PDF, docx and md fixtures to `v2-attachments.integration.test.ts`.
   - Extractor unit tests: oversized, scanned (no text), corrupt, and password-protected files.
   - Capability-gating tests: native part when supported, text fallback when not.
   - Negative test: Scout still has no path to files outside the workspace.
   - Add locale keys for the new UI messages to every dictionary.
6. **Do not loosen `external_directory`.** It would hide the cause and conflicts with the Security Invariants.
7. **Verify.** `pnpm run check`, `pnpm run test:all`, `pnpm run build`. Then a live run attaching PDF and docx on a PDF-capable model and on DeepSeek, in both Chat and Write.

## Open questions

- Which extractor libraries pass the security audit and bundle cleanly into the VSIX?
- Should scanned PDFs get an OCR path later, or stay a clear "cannot read" message?
- Where should the capability check live, given the VS Code package must not import `@opencode-ai/sdk` directly?

## Out of scope

OCR; loosening `external_directory`, shell, Scout-edit, or delegation denials.

---

# Scribe V2: Startup catalog race, lost model selection, Hindsight path, nono preflight, OpenCode 2.5.1 alignment

Status: draft for review (non-authoritative until implemented; see AGENTS.md doc precedence).

Decisions from review (2026-12-17):

- Hindsight is fixed by a one-line config change (option 5a). Scribe's resolver is not widened.
- The selected model is stored per workspace.
- The `opencode-local` preflight failure is part of this fix.
- No upstream report. Scribe moves to the installed OpenCode release: Homebrew `opencode-v2` 2.5.1 at `/opt/homebrew/bin/opencode`, matching npm `@opencode/client` `latest` = 2.5.1.
- Catalog readiness is event-driven (`model.updated` / `provider.updated` / `agent.updated`), with the barrier backoff kept as a bounded safety net (step 3).
- A saved model that is missing from the catalog falls back silently. There is no notice.
- The stale v1 binary `~/.opencode/bin/opencode` (1.1.56) is deleted (step 1b).

## Problem

After switching the nono profile to `opencode-relaxed` and reinstalling Hindsight, Scribe either forgets the last model or shows "No matching models". The reasoning-review brain toggle is gone, and Hindsight does not reach Scribe.

Findings from a live diagnosis on 2026-12-17 (OpenCode 2.5.1, nono 0.84.0):

### A. Catalog read before the server has loaded it

- A fresh `opencode serve` returns `/api/model` → `[]` and `/api/model/default` → `null` for a short time after it is ready. It then fills in (about 900 models, default `claude-agent/opus`).
  - Unsandboxed: still empty at 5 s, full at 10 s.
  - `nono wrap --profile opencode-relaxed`: empty on the first poll, full about 1 s later.
  - It is not a sandbox denial: `opencode models` lists the same providers inside and outside nono.
- Scribe reads the catalog about 0.3 s after the server is ready (log: `plugin activation state=ready attempt=1/3`).
- `runPluginActivationBarrier` (`packages/agents/opencode/src/opencode-agent.ts:~3247`) retries only when the request throws. A successful `data: null` counts as ready, so `readProviderCatalog` (`:~3352`) caches an empty catalog. The result is "No matching models".
- The brain toggle (`InputArea.tsx:~753`) shows only when reasoning review is `available`. `resolveRestrictedReviewProvider` (`opencode-agent.ts:~1225`) uses the same native default. A `null` default gives `model-unavailable`, logged as `stage=provider outcome=missing-model`. Nothing retries it.

### B. Selected model overwritten on every providers refresh

- `webview/App.tsx:~390` sets the selection to `configModel || default.general || default.code || first default` on every `providers` message. It ignores the current selection and `recentModels`.
- `readConfigModel` (`chat-view-provider.ts:~1124`) uses plain `JSON.parse`. The global `opencode.json` has `//` comments, so it always returns `undefined`. The selection therefore depends on the native default, which is `null` during the race in A.
- `setModel` (`chat-view-provider.ts:~894`) only changes the agent's in-memory model. Nothing is persisted on the host, so a reload or server restart loses the choice.

### C. The Hindsight shim is not recognised

- Both launches log `hindsight=absent`.
- `~/.config/opencode/opencode.json:163` loads `/Users/zeug/.config/opencode/local/hindsight-v2`. That directory contains only an `index.ts` with `export { default } from "/Users/zeug/.hindsight/coding-agents/dist/opencode2.js"`.
- `readHindsightPackageMetadata` (`hindsight-plugin-resolver.ts:~229`) walks up from the plugin path to the nearest `package.json`. It finds `~/.config/opencode/package.json`, which has no `name`, so the entry is not approved and resolution returns `undefined`.
- The real package `~/.hindsight/coding-agents` (0.9.1, name `@vectorize-io/hindsight-coding-agents`) is built to be loaded directly by path. Its `index.js` is the OpenCode v2 entry point ("v2 ignores `main` and loads `<dir>/index.js`"), and `exports["./server"]` points to the same file.
- Even when resolution succeeds, the retention gate described in the Hindsight section above still drops the integration while retention is off.

### D. The `opencode-local` preflight fails because of a 4 KB output cap

- One window logged `preflight=preflight-failed profile=opencode-local`, fell back to the VS Code sandbox, and reasoning review then returned `request-failed-agent-not-found`.
- Cause, reproduced: `preflight()` (`packages/platforms/vscode/src/nono-resolver.ts:~140`) runs `nono profile show <profile>` with `maxBuffer: NONO_PREFLIGHT_MAX_BUFFER` (4,096 bytes, `:11`).
  - `nono profile show opencode-local` now writes 4,212 bytes to stdout, so Node aborts with `ERR_CHILD_PROCESS_STDIO_MAXBUFFER`.
  - `boundedDiagnostic` maps that to `preflight-failed`.
  - `opencode-relaxed` writes 3,725 bytes and passes, but would fail if the profile grows by about 400 bytes.
- The command succeeds (exit 0) in about 0.07 s, so it is not a timeout or a policy problem.
- The VS Code-backend `agent-not-found` is a separate symptom. Re-check it after D is fixed; if it persists, trace it under Plan step 7.

### E. Scribe still targets OpenCode 2.1.x

- `@opencode/client` is pinned at `2.1.0` (`packages/agents/opencode/package.json:18`). The server is started with `expectedVersion: "2.1.3"` and `versionPolicy: "stable-v2-forward"` (`opencode-agent.ts:~1810`).
- The installed server is 2.5.1. The forward policy accepts it, but the client and protocol types are four minor versions behind. The async catalog warm-up in A is new behaviour that the 2.1 client contract does not describe.
- A stale v1 binary `~/.opencode/bin/opencode` (1.1.56) is still on disk. It is not on PATH today, but if PATH order changes, Scribe should reject it clearly rather than fail obscurely.

## Goal

- Scribe runs against the installed OpenCode 2.5.1 with a matching client.
- It never caches an empty catalog during startup.
- The model picked in a workspace survives refreshes, reloads and server restarts.
- The brain toggle appears once a default model exists.
- Hindsight resolves through the approved package path.
- nono preflight is independent of profile output size.

## Plan

### 1. Hindsight (C): config change, outside the repo

File: `/Users/zeug/.config/opencode/opencode.json`, line 163, in the `plugins` array.

```diff
   "plugins": [
     "@mohak34/opencode-notifier@latest",
     "/Users/zeug/.config/opencode/local/context-mode-v2",
-    "/Users/zeug/.config/opencode/local/hindsight-v2",
+    "/Users/zeug/.hindsight/coding-agents",
     "/Users/zeug/.config/opencode/local/goal-state-path",
```

- Keep the `skills` entry on line 158 (`/Users/zeug/.hindsight/coding-agents`). It is a separate key and does not conflict.
- Keep the shim directory for now as a rollback. Delete it once the TUI and Scribe are both confirmed.
- Back up first (`opencode.json.pre-hindsight-path`), following your existing naming.
- Restart the OpenCode TUI service (`opencode serve --service`, PID 1239 today) so the TUI picks up the change.
- Check:
  - the TUI still exposes `hindsight_*` tools (`hindsight_diagnose` responds);
  - after Plan step 6, the Scribe Output log shows `hindsight=approved-descriptor`.
- Then apply the retention-gate fix from the Hindsight section above (`extension.ts:~455`). Without it, Scribe still logs `hindsight=absent` while retention is off.

### 1b. Remove the stale v1 binary (E), outside the repo

- Delete `~/.opencode/bin/opencode` (1.1.56, dated 2026-02-11) and the then-empty `~/.opencode/bin/`.
  - Leave the rest of `~/.opencode/` alone; it holds `plan/` and other state.
- Pre-checks (done 2026-12-17):
  - not on PATH (`which -a opencode` shows only `/opt/homebrew/bin/opencode`);
  - not referenced in `~/.zshrc`, `~/.zprofile`, `~/.zshenv` or the nono profiles.
- Before deleting, check again with `which -a opencode`, and grep VS Code `settings.json` for an explicit `opencode` executable path.

### 2. Move to the installed OpenCode release (E)

Do this first among the code changes, so later fixes are written against the 2.5.1 contract.

- Bump `@opencode/client` to `2.5.1` in `packages/agents/opencode/package.json`, and `@opencode/protocol` / `@opencode/schema` to whatever it resolves. Run `pnpm install`.
- Set `expectedVersion: "2.5.1"` in `opencode-agent.ts:~1810`. Keep `stable-v2-forward`.
- Raise `MINIMUM_STABLE_V2_VERSION` in `private-v2-server.ts` to `2.5.0`, so older V2 servers fail fast with `version-mismatch`.
- Update the strict CLI version parser and its tests to accept 2.5.x and reject 1.x.
- Fix type and API drift from 2.1 to 2.5:
  - check the client surface used by `readProviderCatalog`, `model.default`, `plugin.list`, `agent.list`, `skill.list`, sessions and events;
  - check that the SSE event stream in 2.5.1 delivers the catalog events used in step 3, including their `location` shape;
  - look up current docs via ctx7 first.
- Update `README.md`, `docs/architecture.md` and any version pins that mention 2.1.x.
- Run the repo security audit workflow on the dependency bump.

### 3. Wait for the catalog to load (A)

Finding from the 2.5.1 client package, inspected but not executed:

- The server sends `provider.updated`, `model.updated`, `agent.updated`, `command.updated` and `skill.updated` events.
- The official client invalidates its catalog and syncs it again when they arrive (`service-timing` chunk: `catalogEvents` and `refreshCatalog`).
- Scribe handles none of these today (no matches in `packages/`).

Primary mechanism: events.

- Map `provider.updated`, `model.updated` and `agent.updated` in the agent package's event mapping. Location-scoped events must match the workspace directory; events with no location apply to all locations.
- Expose them as one bounded `catalogChanged` signal. Do not forward raw payloads to the webview.
- In `ChatViewProvider`, a `catalogChanged` signal triggers a debounced (about 150 ms, matching the client's `settleMs`) re-read of the provider and agent catalogs and a `providers` message.
- The same signal drives the reasoning-review retry in step 4.
- Add these event names to the typed protocol only if the webview needs them. The plan expects it does not: the host re-posts `providers`.

Safety net: keep the barrier, but stop it accepting an empty catalog. The barrier covers the case where an event is missed or arrives before the SSE subscription starts.

- In `runPluginActivationBarrier`, after a successful `model.default`, also call `model.list`.
  - If the default is `null` and the list is empty, treat the server as still loading and retry.
  - Use a backoff schedule of 250, 500, 1000, 2000, 4000 ms and then 4000 ms repeating, within the existing 18 s `PLUGIN_ACTIVATION_DEADLINE_MS`. Raise `PLUGIN_ACTIVATION_MAX_ATTEMPTS` to match.
- If the list has models but the default is `null`, treat it as ready. That is a real "no default configured".
- If the deadline passes with a valid but empty catalog, mark the barrier `catalog-empty`. Log `[opencode-chat] plugin activation state=catalog-empty attempts=N`. Return an empty catalog rather than an error, so the UI shows its "no models" state.

### 4. Retry reasoning review after the catalog loads (A)

- In `restricted-review-holder.ts`, after a `missing-model` result (`:~106`), allow exactly one re-resolution, triggered by the first `catalogChanged` signal from step 3 or the next successful non-empty providers refresh, whichever comes first.
- Do not loop or retry on a timer.
- Log `stage=provider outcome=retry-after-catalog` so it is visible.

### 5. Keep the workspace's model choice (B)

- **Host store.** Add `ChatModelPrefs` in `packages/platforms/vscode/src/chat-model-prefs.ts`, modelled on `chat-mcp-prefs.ts`. It uses `context.workspaceState` with key `opencodeScribe.selectedModel` and value `{ providerID, modelID, variant? }`.
  - Sanitise on read: strings only, bounded length, no control characters.
  - Construct it in `extension.ts` next to `VscodeChatMcpPrefsStore` (`:~389`) and pass it to `ChatViewProvider`.
- **Writing.** `case "setModel"` (`chat-view-provider.ts:~894`) saves the choice to the store before calling `agent.setModel`. Effort changes also update `variant`.
- **Restoring.** Add an optional `workspaceModel?: string` field to the `providers` message in `packages/core/src/protocol.ts`.
  - On `getProviders` and refresh, the host sends `workspaceModel` only if the stored model exists in the received catalog.
  - If it exists, the host also calls `agent.setModel` once after connecting, so the server uses it too.
  - An invalid stored model is left in place, not deleted, so it comes back if the provider returns, but it is not sent.
- **Webview** (`App.tsx:~390`). Choose the model in this order, using the first candidate that exists in the received catalog:
  1. the current in-memory selection;
  2. `workspaceModel`;
  3. `configModel`;
  4. the native default.
  - Move this resolution into `useProviders` as a pure helper so it can be unit-tested.
  - `recentModels` stays a list for the picker only and no longer decides the selection.
- **Config read.** Replace the `JSON.parse` in `readConfigModel` with the comment-tolerant reader in the agents package. Export a `readGlobalConfigModel(configDir)` from `@opencode-chat/agent-opencode` that reuses `parseJsonc` from `hindsight-plugin-resolver.ts` and handles both `opencode.json` and `opencode.jsonc`. Keep `normalizeConfigModel` for the V2 object form. This keeps the VS Code package away from the SDK.

### 6. nono preflight that ignores output size (D)

- In `nono-resolver.ts`, `preflight()` and `discoverNonoProfiles()` call `execFile` with a 4 KB `maxBuffer`.
  - **`profile show`:** use a `spawn`-based runner with `stdio: ["ignore", "ignore", "ignore"]` and a timeout, and decide only on the exit code. This matches the existing comment that the preflight does not read the profile's policy contents.
  - **`--version`:** same change.
  - **`profile list`:** this one must parse stdout, which is 1,360 bytes today. Raise its own cap to 64 KB, keep the timeout, and keep the bounded parser.
- Map a buffer overflow to its own diagnostic, `preflight-output-limit`, instead of `preflight-failed`, so a recurrence is easy to diagnose. Add it to `NonoDiagnostic` and the log mapping.

### 7. Trace the VS Code-backend `agent-not-found` (D follow-up)

- After step 6, reproduce with the nono backend disabled.
- If `request-failed-agent-not-found` persists, check that the restricted-review agent overlay is in `OPENCODE_CONFIG_CONTENT` and that `agent.list` returns it under 2.5.1. Agent schema drift from step 2 is the most likely cause.

### 8. Tests

- **Version (E):**
  - the server rejects 2.1.x and 1.x with `version-mismatch` and accepts 2.5.x;
  - the CLI parser accepts `opencode v2.5.1` and rejects `1.1.56`.
- **Catalog barrier (A):**
  - a fake server returns an empty catalog and `null` default for N calls, then a full catalog: the barrier waits and the catalog is populated;
  - models with a `null` default are ready immediately;
  - an empty catalog past the deadline gives `catalog-empty` without throwing;
  - an existing case: errors still retry or fail as before.
- **Catalog events (A):**
  - `model.updated`, `provider.updated` and `agent.updated` for the workspace location trigger one debounced catalog re-read and `providers` post;
  - a burst of events gives one re-read;
  - events for another directory are ignored;
  - location-less events apply;
  - no event payload reaches the webview.
- **Reasoning holder (A):** `missing-model` followed by a populated catalog re-resolves exactly once and becomes `available`. A second `missing-model` does not re-trigger.
- **Model prefs (B):**
  - store: sanitisation, read and write round trip, per-workspace isolation (two mementos);
  - host: `setModel` saves; `providers` includes `workspaceModel` only when it is in the catalog; `agent.setModel` is called once after connecting;
  - `readGlobalConfigModel`: JSONC with comments and trailing commas, `.jsonc` precedence, V2 object form; malformed input returns `undefined`;
  - webview scenarios 06 and 27: a refresh keeps the current selection; a reload restores `workspaceModel`; an unknown `workspaceModel` falls back silently (no toast or notice) to the config model, then the default; `recentModels` no longer drives the selection.
  - Add any new locale keys to every dictionary.
- **nono (D):**
  - preflight passes with more than 4 KB of output and fails on a non-zero exit, a timeout, or ENOENT;
  - `profile list` parsing works up to 64 KB, and a bigger output gives `preflight-output-limit`;
  - an existing case: an unsafe profile name is still rejected.
- **Hindsight (C):** a resolver fixture for the real package layout (a directory with an approved `package.json`, `index.js` and `dist/opencode2.js`) resolves. A no-`package.json` shim under a parent with an unnamed `package.json` stays unresolved, as a negative test.

### 9. Verify

- Run `pnpm run check`, `pnpm run test:all` and `pnpm run build`.
- Live cold start under `opencode-relaxed`, then again under `opencode-local`:
  - Output log shows `preflight=resolved-and-preflighted` for both profiles;
  - the model list is populated on first open (no "No matching models");
  - pick a non-default model, reload the window: the same model is still selected; a second workspace keeps its own choice;
  - the brain toggle is visible;
  - Output log shows `hindsight=approved-descriptor`, and Chat can list Hindsight knowledge pages.
- Repeat once with the VS Code sandbox backend to close step 7.
- Record the version move and the catalog-warm-up finding in `CHANGELOG.md`. Add a Hindsight correction note if any memory still describes the 2.1.x target.

## Open questions

None outstanding. Resolved in review:

- Readiness: events first, with the bounded barrier as a safety net.
- A missing saved model falls back silently.
- The stale v1 binary is deleted.

Risk to watch: if 2.5.1 sends no catalog event for the initial warm-up, only for later changes, the safety-net barrier is what fixes the cold start. Tests in step 8 cover both paths.

## Out of scope

- Upstream reports.
- Changing nono profile contents.
- Widening the Hindsight resolver.
- Loosening sandbox, shell, Scout-edit or delegation denials.
