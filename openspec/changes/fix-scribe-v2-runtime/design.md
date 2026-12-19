# Design

## Context

See `proposal.md` for the motivation and `specs/` for the behavior contract.
The work crosses the OpenCode agent adapter, VS Code host, and webview while
preserving the provider-neutral core protocol and existing sandbox boundaries.
The current agent package pins `@opencode/client` to `2.1.0`, production
launches set `expectedVersion` to `2.1.3`, and the forward server check compares
the observed version against that expected value. The nono resolver uses
captured command output for preflight, including commands whose output is not
needed. The webview reselects the configured/native default on provider refresh
and the host does not persist model choice. Hindsight preflight construction is
currently conditional on retention settings.

Coding standards policy pin: 15y-senior-coding-standards r0.1.0.

The installed OpenCode `2.6.3` binary's MCP naming contract is known from direct
inspection: it composes `${namespace}_${name}`, then replaces every character
outside `[a-zA-Z0-9_-]` with `_`; hyphens are preserved. Context7 did not return
version-specific `2.6.3` documentation, so API and event compatibility must be
checked against the exact pinned package and installed server rather than
inferred from the current documentation index.

## Goals / Non-Goals

**Goals:**

- Implement the five delta specs using the existing adapter, host, webview, and
  workspace-state boundaries.
- Keep selected MCPs, Hindsight, attachments, and model persistence subject to
  their existing trust and workspace controls.
- Make automated checks hermetic; defer operator-owned configuration and live
  integration checks to the orchestrator.

**Non-Goals:**

- Change shared core attachment or event contracts unless an existing typed
  contract cannot express the specified behavior.
- Add OCR, broaden sandbox grants, alter independent TUI behavior, or install,
  configure, or modify OpenCode, Hindsight, or nono outside the repository.
- Add a general-purpose file extraction framework beyond the bounded PDF/DOCX
  path required here.

## Decisions

### 1. Separate the client pin from the stable-server floor

Pin `@opencode/client` and production `expectedVersion` to exactly `2.6.3`.
Keep `versionPolicy: "stable-v2-forward"` and
`MINIMUM_STABLE_V2_VERSION = "2.5.0"`. Under the forward policy, validate the
observed server version against the separate floor (`>=2.5.0`, stable major
`2`, and `<3.0.0`) rather than treating the `2.6.3` expected-version value as
the minimum. The current comparison would otherwise reject 2.5.x despite the
approved compatibility range. Keep the strict CLI parser aligned with that
range. Test accepted 2.5.x/2.6.x versions and rejection of 2.1.x, 1.x,
pre-release, malformed, and 3.x versions.

Upgrade the package and lockfile together, then check the exact 2.6.3 client
surface used by catalog, plugin, agent, skill, session, and event code. The
same version and protocol checks must cover both SDK-managed and direct-child
launches.

**Alternative considered:** use the client pin as the server's minimum version,
as the current forward comparison does. That cannot meet the approved
2.5.x-and-2.6.x acceptance range when the client pin is 2.6.3.

### 2. Derive MCP permissions from the existing Chat preferences

Use the persisted Chat preference map as the single source for both the MCP
startup overlay and research-role tool patterns. For each selected server name,
apply the OpenCode 2.6.3 namespace normalization exactly:

```text
sanitize(name) = name.replace(/[^a-zA-Z0-9_-]/g, "_")
pattern        = `${sanitize(name)}_*`
```

Hyphens remain unchanged, so `pdf-reader` maps to `pdf-reader_*` and
`brave-search` maps to `brave-search_*`. Skip an empty sanitized namespace and
the reserved `hindsight` namespace (case-insensitive); MCP selections must not
grant or override Hindsight's separately gated tools. The native Context Mode
plugin is discovered through OpenCode's plugin configuration, not Chat MCP
preferences, so keep `ctx_*` as a standing allowance for Scout,
`chat-research-worker`, and Build-backed Write. If a selected MCP server is
named `context-mode`, its tools receive only the normal `context-mode_*`
pattern. Apply selected MCP patterns to all three roles. Preserve the existing
role denials and document selected MCPs as untrusted downstream tools.

After `setMcpPrefs` persists a map, compare the sorted derived pattern sets
before and after the write. If the set changes while all sessions are idle,
reconnect immediately through the existing serialized
`sandboxController.update(resolveChatSandboxSettings(...))` path. If any session
is busy, keep one pending reconnect and coalesce further changes; when all
sessions become idle, reconnect once using the latest stored preferences only
if their patterns differ from the launch-time set. Returning to the launch-time
set cancels the pending reconnect. A successful `server.connected` event resets
that baseline and clears pending state because the new launch already applied
the preferences; provider disposal also clears it. Reuse the existing session
status and prompt-queue activity tracking rather than adding another busy-state
tracker. This leaves `connectMcp`/`disconnectMcp` as live connection controls
and avoids restarting for map changes that do not alter permissions.

**Alternative considered:** maintain another static reviewed-prefix list for
MCP server namespaces. That leaves newly configured or selected servers
unusable and duplicates the Gear preference source of truth; the standing
`ctx_*` allowance is instead limited to the separately configured native
Context Mode plugin namespace.

### 3. Keep Hindsight discovery separate from retention policy

Construct the preflight integration whenever the exact approved plugin resolves,
regardless of `enabled` or `automaticSessionRetention`. Preflight continues to
disable hooks and carry no retention tool patterns; use the resulting observed
inventory to build the exact recall surface. Apply retention settings later,
only to explicit retention and lifecycle behavior through the existing
backend-specific policy. Keep the research worker excluded and leave unresolved
or incomplete provider inventory without Hindsight permissions.

**Alternative considered:** keep using retention policy to decide whether to
resolve Hindsight. That prevents the agent from discovering recall tools when
retention is intentionally off.

### 4. Fall back to bounded host-side document text

Use the model metadata already mapped by the agent package to decide whether a
PDF or DOCX can be sent natively. For unsupported native input, extract text in
the VS Code host from the already trusted attachment path, enforce finite input
and output bounds, and pass it through the existing send path as an inline
`text/plain` file part with a filename header. Keep the user-authored prompt
text unchanged so extracted content remains an attachment, not visible
user-authored text or reasoning-review source text. Do not make the VS Code
package depend directly on the OpenCode SDK. Keep Markdown/plain-text behavior
and the native attachment route for capable models.

Select PDF and DOCX extractor dependencies only after reviewing maintenance,
transitive dependencies, bounded-input behavior, and VSIX bundling; pin
approved versions and run the repository security audit workflow before
acceptance. Corrupt, password-protected, oversized, and no-text documents must
produce a bounded cannot-read result. In particular, scanned PDFs receive no
OCR path. Do not broaden `external_directory` or sandbox reads to work around
model fallback.

**Selected dependencies:** Pin `unpdf@3.1.0` (MIT; published 2026-12-12;
2,542,804 bytes unpacked) and `mammoth@1.13.1` (BSD-2-Clause; published
2026-12-05; 8 direct and 14 transitive-only runtime dependencies). `unpdf`
includes a serverless PDF.js build; its `pdfjs-dist` and `@napi-rs/canvas`
peers are optional and remain uninstalled. Node `Buffer` PDF extraction passed
without either peer. `mammoth.extractRawText({ buffer })` passed a DOCX Buffer
fixture. The VS Code host esbuild configuration bundled both candidates with
only `vscode` external and no config changes; the proof bundle was 4,795,495
bytes versus 1,878,976 bytes before extractor imports (+2,916,519 bytes).
Direct `pdfjs-dist@6.5.438` was rejected as a larger option (37.6 MB unpacked,
Node `>=22.13.0`); `pdf-parse@2.4.5` was rejected because it adds a native
canvas dependency. The workspace audit reported no advisories for the selected
extractors, while reporting existing advisories in unrelated dependencies.

Neither selected API exposes an intrinsic hard input/output quota. The host
must reject files over its configured byte bound before parsing and cap text
before sending it; these checks bound accepted input and model payload, not
peak parser memory. In particular, Mammoth uses JSZip and expands document XML
before returning extracted text, so compressed archive expansion remains a
resource-risk limitation for the bounded host implementation.

**Alternative considered:** always send native file parts and rely on the model
to recover. The reported unsupported-modality failure shows that this does not
make the file content available.

### 5. Persist selection in host-owned workspace state

Add a small host store modeled on the existing Chat MCP preference store, using
workspace state for `{ providerID, modelID, variant? }`. Sanitize reads and
write the selection before forwarding `setModel`; update `variant` when effort
changes. Include `workspaceModel` in provider messages only when the saved model
is present in the received catalog. On the webview, keep the first available
candidate in this order: current in-memory choice, workspace choice,
comment-tolerant configured model, then native default. Preserve an unavailable
stored model without selecting or deleting it; `recentModels` remains only a
picker affordance.

Read global `opencode.json` and `opencode.jsonc` through a comment-tolerant
reader exported by the agent package, not by importing the OpenCode SDK into
the VS Code package. Apply a valid workspace model to the connected agent once
after connection.

**Alternative considered:** use the webview's recent-model list as selection
state. It is UI-only state and cannot provide authoritative per-workspace
restoration across host or companion restarts.

### 6. Treat catalog warm-up as readiness, not an empty result

Extend the existing activation barrier to read both the native default and
model list. Retry only when the default is null and the list is empty, using
250, 500, 1000, 2000, then repeated 4000 ms delays within the existing 18 s
deadline. A non-empty list with no default is ready; an empty list after the
deadline is a valid empty-catalog result, not a connection error.

Map `provider.updated`, `model.updated`, and `agent.updated` in the adapter to a
bounded internal catalog-change signal. Ignore location-scoped changes for
other workspaces; treat location-less changes as applicable. The host debounces
refreshes by about 150 ms, rereads provider and agent catalogs, and publishes
the existing provider message only. Do not forward raw event payloads. Use the
first catalog-change signal or next successful non-empty provider refresh,
whichever occurs first, to permit exactly one reasoning-review retry after
`missing-model`; do not add timer retries.

**Alternative considered:** retry only when a catalog request throws. A valid
but temporarily empty response is not an exception, so this misses the startup
race.

### 7. Bound only nono output that must be parsed

For `nono profile show` and `nono --version`, use a timeout-bounded child runner
that discards stdout/stderr and decides only from process completion and exit
status. For `nono profile list`, capture output with a 64 KiB ceiling and keep
the existing safe-name parser; distinguish output-limit exhaustion with
`preflight-output-limit`. Preserve pre-launch backend selection and its
existing fallback semantics; once nono is selected, do not add a fallback on
startup failure.

**Alternative considered:** merely raise the shared capture buffer. The
profile-show and version commands do not need output, and a larger shared
buffer would retain an unnecessary bound without fixing the underlying
dependency on unused output.

## Risks / Trade-offs

- **The exact 2.6.3 package surface differs from the current client** → inspect
  the pinned package and installed binary, update only the affected mappings,
  and require focused contract tests before the full suite.
- **A new parser adds attack surface or makes the VSIX too large** → qualify
  bounded PDF/DOCX dependencies before adding them, pin them, test malformed
  and oversized fixtures, and run the security audit workflow.
- **A selected MCP namespace permits tools from an untrusted downstream
  server** → scope the allow pattern to the exact selected normalized
  namespace; retain role denials and the existing user trust notice.
- **A catalog remains empty after startup retries** → publish the explicit
  empty state after the bounded deadline rather than hanging or presenting a
  transport error.

## Migration Plan

1. Update the client pin, lockfile, version contract, and version tests as the
   first code change; then implement the independent fixes against the pinned
   package contract.
2. Keep release acceptance behind `pnpm run check`, `pnpm run test:all`, and
   `pnpm run build`, plus the orchestrator-owned live checks below.
3. If the new Scribe build must be rolled back, restore the last verified Scribe
   package and its matching lockfile as a unit. Do not downgrade or rewrite the
   operator's OpenCode binary/configuration. If no compatible verified Scribe
   build is available, disable the candidate extension and use the independent
   OpenCode TUI.

## Operator-Owned and Orchestrator Verification Notes

These are not builder tasks and must not be performed by a repository builder.

- **External Hindsight configuration:** the operator backs up
  `~/.config/opencode/opencode.json`, replaces the shim entry
  `/Users/zeug/.config/opencode/local/hindsight-v2` with the approved package
  path `/Users/zeug/.hindsight/coding-agents`, keeps the separate `skills`
  entry, and restarts the existing `opencode serve --service`. The operator
  verifies TUI Hindsight first; Scribe live checks follow implementation.
- **External stale V1 binary:** before removing
  `~/.opencode/bin/opencode` (1.1.56), the operator rechecks `which -a opencode`
  and VS Code settings for an explicit executable path. Remove only that stale
  binary and its directory if empty; leave all other `~/.opencode` state alone.
- **Live checks:** the orchestrator verifies selected `pdf-reader` and
  `brave-search` tools in Chat and Write, Hindsight recall in Chat and Write
  with retention settings off, PDF/DOCX native and extracted-text paths in
  capable and incapable models, scanned-PDF messaging/no OCR, cold catalog
  startup and model restoration across reload/workspaces, the reasoning-review
  retry, and nono success/fallback behavior with the relevant local profiles.
  These checks require the operator's real configuration and are not claimed by
  hermetic tests.
