# Security Policy

## Supported Versions

| Version | Supported          |
|---------|--------------------|
| main    | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

**Do NOT open a public GitHub issue for security vulnerabilities.**

Report via GitHub private vulnerability reporting:
https://github.com/zeug-zz/opencode-chat/security/advisories/new

Expect a response within 72 hours. Please include:
- Description of the vulnerability
- Steps to reproduce
- Affected versions
- Any potential mitigations you've identified

## Scope

This policy covers:
- The application code and its dependencies
- API key handling and configuration management
- CI/CD pipeline security
- Dependency supply chain (pnpm/npm)
- VS Code extension security (webview ↔ host message protocol)
- MCP server trust boundaries (Scout agent permissions)

## MCP Server Trust Model

The OpenCode Scribe extension launches an extension-owned OpenCode server with a read-only Scout agent
(`packages/agents/opencode/src/opencode-agent.ts`). Scout's config overlay denies edit and bash, and
denies task targets with wildcard default-deny except for the exact `chat-research-worker`,
`chat-reasoning-critic`, and `chat-reasoning-verifier` targets. The read-only worker runs in
`subagent` mode with explicit wildcard tool denial. MCP tool permissions for Scout, the worker, and
Write follow the servers selected in the Chat Gear preferences; each selected server grants its
normalized namespace, while `ctx_*` remains a standing allowance for native Context Mode plugin
tools. The two hidden reasoning
subagents are tool-less, deny-only agents with an explicit `execute` denial and fixed JSON schemas
that bound the requested item and field sizes; each is limited to one on-demand call per active Scout
turn. Write receives neither target.
However:

- **MCP servers remain untrusted.** Local MCP processes launched by the sandboxed server
  inherit its process, filesystem, and network restrictions; remote MCPs follow the network
  policy. Selected tools run with their server's own capabilities: ticking a server that can write
  files or run commands (for example, a filesystem MCP) gives Scout and the worker that ability
  through the MCP, outside Scribe's native edit/Bash denials. Tick only servers trusted for research.
- **Treat MCP server input as untrusted.** Verify tool permissions on all connected MCP servers.
- **The Scout read-only overlay is defense-in-depth**, not a sandbox. It limits the Scout
  agent itself; downstream tool execution through MCP servers is the user's responsibility.

Scout cannot delegate to arbitrary or user-defined agents, including agents merely named with the
`chat-research-*` prefix. The exact reasoning targets are available only for warranted contested or
high-stakes arguments; the critic identifies bounded objections, and the verifier checks specific
critic objections. Each may run in the background, but Scout must wait for completion before relying
on a result. The injected worker cannot edit, use Bash or shell execution, invoke `task` recursively,
perform coding or package operations, control a terminal, or use MCP tools from servers not selected
in Chat Gear. Selected MCP tools are downstream untrusted capabilities and may exceed native role
denials; users should select only servers they trust for research roles.

The critic/verifier JSON schemas are included in their fixed system instructions with a two-step
limit, explicit item/string bounds, and no-extra-fields requirement. OpenCode 2.1.4 exposes no
per-agent response-schema field for the native `subagent` tool, so Scribe does not claim server-side
validation of generated output: the schema is a model instruction, and returned text remains
untrusted. Do not treat malformed output as verified evidence.

### Scribe Server Plugin Trust Boundary

The bundled `drmrStudio.scribe-reasoning-context` plugin is trusted companion-process code, not an
isolated MCP child. The extension verifies its composite SHA-256 pin
(`6237c9634565146a159811ce578994749a5137bc05a265e212338ac453d826ae`) before adding it by path to the
in-memory overlay for Scribe's private server; it is never written to user/project configuration or
loaded into the independent OpenCode TUI. It defines no tools or model route. Because the installed
extension directory is outside nono profile grants, nono launches add one read-only `--read` grant
for exactly that verified plugin directory, and only when the plugin is launched; no write grant,
inherited-plugin grant, or broader extension-directory access is added. Its
`permission.evaluate` hook fails closed for identified reasoning-target calls outside Scout's active
turn or after that target has already been used. Because OpenCode 2.1.4 may reuse a previously
confirmed allow without re-running that hook, `tool.execute.before` also checks each actual reasoning
tool invocation and rejects repeats; unrelated permission evaluations are left unchanged. Any
permission evaluation attributed to either reasoning agent is denied. The agent transform removes
configured broad Scout delegation grants and reasserts only the exact three targets above; it fails
closed if Scout or either hidden reasoning profile is unexpected.

The plugin keeps only bounded, in-memory session/turn state (at most 16 active entries) and never
persists reasoning context or call counts. Context injection is Scout-only and outgoing-call-only.
The context hook removes model tool definitions only for the exact identities
`vibefeld-restricted-review`, `chat-reasoning-critic`, and `chat-reasoning-verifier`; this strips
native V2 tools appended by plugins after Scribe's profile transform. The separate
`session.generate` hook filters definitions only for `vibefeld-restricted-review`. These filters
remove definitions; they grant no authority and leave deny policies and the existing permission and
execution-denial hooks in force. For an identified restricted role, `tools` must be a plain tool map;
the plugin removes every own key and verifies that the map is empty. A missing or malformed
container, filtering exception, unremovable definition, or any leftover key throws a fixed error from
that restricted branch so the affected model request is not sent to the provider. These errors are
not caught by Scout's separate brief-injection path. Native permission-denial and execution-denial
hooks remain in force independently of filtering.

The Scout brief-injection context path remains total and fail-open: it performs no I/O, may wait only
for the plugin-capped in-memory grace promise of at most 2 seconds, and skips the brief on internal
error or expiry so ordinary Scout generation continues. Plugin absence or failure disables reasoning
assist only, preserving ordinary Chat. A pinned OpenCode 2.2.0 native integration observed that a
throwing `session.generate` hook made no provider request and a subsequent Scout generation still
succeeded; this is isolated fixture evidence, not an actual-host guarantee. The older 2.1.3 fixture
establishes source availability only. Completed foreground reasoning-subagent results are capped at 2,048
characters by `tool.execute.after`. Background completion is delivered through native
`sessions.synthetic`, outside that hook; an isolated native fixture observed a 2,461-character
background result, so Scribe does not claim a background completion cap. The same fixture observed
foreground and background repeat-denial results in the parent Scout continuation; its fixed denial
branch indicated parent-session attribution, not a reviewer-as-agent event. It cannot distinguish
whether `permission.evaluate` or `execute.before` produced each repeat error.

The effective hidden critic/verifier profiles retain four native non-deny defaults despite the
plugin transform filtering configured non-deny rules: wildcard `allow`, `read *.env` and
`read *.env.*` `ask`, and `read *.env.example` `allow`. These occupy positions 0–3. OpenCode 2.1.4
had 26 later rules; 2.2.0 has 27. The strict fixtures verify the exact four-rule prefix followed
by at least 26 rules, with every trailing rule a deny, including wildcard and `execute` denies.
Under native last-matching-rule semantics, the defaults are shadowed by this later explicit deny
baseline. Scribe still does not describe the serialized profiles as deny-only. All reasoning child
provider requests had zero tool definitions, and plugin tests verify that permission evaluations
for either reviewer are denied. See the Task 6.6 evidence for the bounded native manifests and
exact checks.

**Approved V2 migration target (not yet delivered):** native Code Mode `execute` composes Scout's,
the exact worker's, and Build-backed Write's otherwise-permitted tools; restricted reviewers stay
tool-free. It does not grant shell/process access, Scout/worker editing, arbitrary delegation,
unrelated worktree/session mutation or administration tools, or unapproved tools. Native `fetch`
is not permission-checked as `webfetch` or restricted to its ordinary tool allowlist. It accepts
methods, headers, and bodies that may have side effects. Scribe adds no interpreter or execution
budget/network restriction; existing backend/OS controls apply, and sandbox-off is not OS
containment.

## Optional Memory Provider and Retention

Memory integration is capability-gated and process-scoped. The companion does
not rewrite the independent TUI's configuration. It preserves supported global
and project plugin entries in the companion's process-scoped overlay; those
plugins are trusted companion-process code, not isolated MCP children. The
current approved adapter requires the exact Hindsight coding-agent package
identity and exposes only exact verified recall/search and reflection tools to
Chat/Scout and Write/Build.

Explicit retention is a separate durable write. It is available only when the
workspace policy enables it, the approved provider reports `retain`, and the
exact retention tool is present in the observed inventory. Every request is
confirmation-gated when required and passes bounded summary, redaction, and
secret rejection checks. The research worker never receives retention, and
deletion, administration, diagnostics, synchronization, wildcard, and unknown
memory tools remain denied.

Automatic session retention is independent from callable memory tools. Its
policy is enabled by default, but it becomes active only for a provider that
passes exact lifecycle, inventory, and sandbox checks; users can disable it per
workspace. Session summaries are bounded and exclude secrets, credentials, raw
tool payloads, large documents, untrusted web content, and unrelated private
data. Provider failures are nonfatal and do not trigger an unsandboxed retry.

When no provider is available or memory integration is disabled, blocked, or
fails, the companion remains usable with ordinary OpenCode context and
applicable `AGENTS.md` guidance. `AGENTS.md` is project policy, not durable
memory, and retrieved/provider content remains untrusted evidence rather than
instruction authority.

### External nono backend and Hindsight tiers

`nono` is optional external tooling. Scribe does not bundle, install, configure,
or modify `nono`, its profiles, or OpenCode/Hindsight configuration. On
supported macOS/Linux, profiles are discovered from
`$XDG_CONFIG_HOME/nono/profiles` (default `~/.config/nono/profiles`). Enabled
Chat sandboxing uses the validated built-in `opencode` profile by default. When
custom profiles are discovered and no choice is stored, Scribe shows one
nonblocking picker; selecting a custom name, such as `opencode-local`, is
optional, and dismissal/default keeps `opencode`. Scribe stores only an explicit
resulting name, never parses profile JSON, and never auto-selects a custom
profile. Both a valid default and a valid custom profile use native Hindsight;
the effective profile must pass this preflight before each companion launch:

```sh
nono profile show <name>
```

Only an unavailable/non-executable nono or an executable/profile preflight
failure before launch selects the existing VS Code compatibility sandbox. That
fallback provides only the exact recall tools
`hindsight_search_knowledge_pages`, `hindsight_list_knowledge_pages`, and
`hindsight_read_knowledge_page` when all are detected; reflection, writes,
capture, diagnostics, synchronization, automatic retention, and lifecycle
operations remain unavailable. A nono startup or runtime failure after nono has
been selected fails closed; it does not downgrade to the compatibility sandbox
or an unsandboxed companion.

Nono and the VS Code compatibility sandbox are separate enforcement policies;
Scribe does not claim that they are equivalent without opt-in verification in
the target environment. The integration check is off by default and may be run
only with explicit operator/disposable-environment authorization:

```sh
OPENCODE_CHAT_RUN_NONO_INTEGRATION=1 \
OPENCODE_CHAT_NONO_PROFILE=opencode \
pnpm --filter @opencode-chat/agent-opencode test
```

To test an explicitly selected custom profile, replace `opencode` with that
discovered profile name.

`OPENCODE_CHAT_RUN_NONO_NETWORK=1` is an additional opt-in only for the optional
network check. These checks do not modify profiles or configuration.

## Extension Write Boundary and Coding Handoff

The extension's user-facing Write mode is backed by OpenCode's `build` agent, with behavioral
guidance to produce requested artifacts. Its broad workspace-scoped edit capability is not a
technical report-only path boundary. Write does not receive agent-level Bash or task/subagent
execution. This boundary applies to the extension-owned server process and does not change the independent
OpenCode TUI's normal Build behavior.

For full coding, shell, package, or unrestricted work, use the existing terminal handoff to open
the active session in an independent OpenCode TUI process. The extension remains available, but
the independent TUI is the supported escape hatch rather than an unrestricted command runner in
the chat UI.

## Chat Sandbox Filesystem Baseline

When Chat sandboxing is active on macOS or Linux, the extension-owned server process tree uses a static,
versioned protected-read baseline covering common credential stores, shell history and
configuration, browser data, and platform-specific keychain and private application data.
Reads outside that baseline remain broad to support local MCPs and installed runtimes and
dependencies. Writes remain constrained to the documented workspace, OpenCode, runtime, and
temporary paths.

Chat sandboxing is controlled from the Chat panel's gear settings: the
`inherit`, `on`, and `off` modes determine whether the extension-owned server
is sandboxed, and **Allow network access** applies to the complete extension
process tree. Local MCPs inherit the sandbox automatically; no MCP-specific
path allowlist is required for Node, Python, uv, Bun, or other installed
runtimes. With network access disabled, remote providers and MCPs fail inside
the sandbox; with it enabled, the extension tree can use provider and MCP
network services.

The current versioned, reviewed expansion adds narrow leaves rather than broad
parent denies. The selected additions are:

- Additional cross-platform credential/private-key leaves: `.claude.json`,
  `.claude/.credentials.json`, `.codex/auth.json`, `.gemini/oauth_creds.json`,
  `.electrum`, `.android/adbkey`, and `.android/adbkey.pub`.

- Cross-platform credential/config: `.config/gh/hosts.yml`,
  `.config/glab-cli/config.yml`, `.config/rclone/rclone.conf`,
  `.config/containers/auth.json`, `.pypirc`, `.cargo/credentials`,
  `.cargo/credentials.toml`, `.config/sops/age/keys.txt`, and
  `.config/age/keys.txt`.
- Cross-platform shell data: `.local/share/fish/fish_history`, `.config/atuin`,
  `.config/nushell`, `.local/share/nushell`, `.zsh_sessions`, and
  `.bash_sessions`.
- macOS: `Library/Application Support/Google/Chrome Beta`,
  `Library/Application Support/Google/Chrome Canary`,
  `Library/Application Support/Microsoft Edge Beta`,
  `Library/Application Support/Microsoft Edge Canary`,
  `Library/Application Support/com.operasoftware.Opera GX`,
  `Library/Application Support/Orion`, `Library/Application Support/LibreWolf`,
  `Library/Application Support/Waterfox`,
  `Library/Application Support/Bitwarden`,
  `Library/Application Support/Proton Pass`,
  `Library/Application Support/KeePassXC`, `Library/Calendars`,
  `Library/AddressBook`, `Library/Notes`, `Library/Accounts`,
  `Library/IdentityServices`, `Library/Application Support/Signal`, and
  `Library/Thunderbird`.
- Linux: `.config/google-chrome-beta`, `.config/google-chrome-unstable`,
  `.config/chromium-browser`, `.config/ungoogled-chromium`,
  `.config/librewolf`, `.config/waterfox`, `.config/qutebrowser`,
  `.config/falkon`, `.config/tor`, `.config/kwalletd`, `.config/keepassxc`,
  `.config/Signal`, `.config/Nextcloud`, `.thunderbird`, and
  `.config/evolution`.

The inventory is intentionally not exhaustive and is subject to later review.
These are narrow reviewed paths only: the baseline is not a whole-home deny and does not deny generic `.config`, generic application-support data, generic `.android`, `.codex`, or `.gemini` parents, other-user homes, or external volumes. The `.config/op` entry is not `.config/opencode`; required OpenCode configuration and provider-authentication data remain available.
Required read grants that exactly overlap, contain, or are contained by a
protected path fail closed before launch; the deny is not removed, the grant is
not broadened, and no unsandboxed retry occurs. The complete extension-owned server process
tree, including local MCP descendants, inherits the baseline, so an MCP that
intentionally reads a newly protected path may be affected.

Inherited plugins reuse these generic compatibility reads and existing write
paths. There are no plugin-name-specific grants or broad home/credential
writes; a plugin requiring an unsupported write path can fail instead. If
inherited plugin loading prevents startup or readiness, the companion retries
at most once with an explicit empty plugin list in the same requested sandbox
mode. It never retries unsandboxed or broadens policy. If the fallback starts,
Chat and Write remain usable and only bounded, redacted diagnostics are
reported; failures after readiness remain operation-level failures. Users who
do not configure plugins retain the plugin-free behavior.

Users who need stronger read isolation should wait for the future advanced
strict-sandbox mode rather than adding ad hoc MCP exceptions.

Outside the protected leaves, existing compatibility behavior remains: reads
stay broad, while writes remain available for permitted workspace, OpenCode,
runtime-cache, and temporary paths.

This is targeted defense-in-depth, not strict confidentiality. Broad compatibility reads remain,
and network-enabled sandbox mode can allow a readable local MCP or other process to transmit data
it can read. The baseline does not promise protection against a malicious process.

Windows does not enforce this read baseline. Chat reports sandboxing as unsupported and uses the
existing unsandboxed path there; the Windows path must not be treated as providing sandbox
read-deny protection.

For supported sandbox launches, the extension host records bounded, redacted diagnostics for sandbox startup/readiness failures, unexpected extension-owned server exits, and failed MCP operations when runtime information is available. Existing
user-visible diagnostics remain bounded, redacted, and transport-aware: exposed
denial wording such as `EPERM`, `EACCES`, or `Operation not permitted` is
retained, while opaque errors remain opaque. Secret values, file contents,
authorization material, environment/configuration data, and request payloads
are not logged. Process-tree inheritance, write containment, network behavior,
MCP compatibility outside the baseline, fail-closed overlap and
no-unsandboxed-fallback semantics, and the Scout/Write/Build boundaries remain
unchanged. The explicit `off` mode remains the compatibility fallback; there is
no MCP-specific exception, reports directory, or exact report-path restriction.

## Accepted Risks

| Date       | Finding | Severity | Rationale |
|------------|---------|----------|-----------|
| 2026-07-10 | —       | —        | All audit modes cleared 0 findings. Threat landscape assessed — no stack-relevant actively exploited CVEs. |
| 2026-09-03 | —       | —        | All audit modes cleared 0 findings and no open Dependabot alerts were present. Adjacent MCP and supply-chain risks are tracked in the dated threat assessment. |

## Audit Trail

Security audits are recorded in `scripts/security/last-audit.json`.
Latest audit: **2026-09-03** (workspace, mode: all) — 0 findings, 0 CVEs.
Threat-monitor risk assessments: `plans/security/risk_assessment-*.md` (latest: `plans/security/risk_assessment-20260903.md`).
Pre-commit hooks: installed (gitleaks v8.30.1).
