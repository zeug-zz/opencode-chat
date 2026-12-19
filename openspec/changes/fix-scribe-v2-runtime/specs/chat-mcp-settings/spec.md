# Spec Delta

## ADDED Requirements

### Requirement: Selected MCP servers grant their namespaced tools to research roles
The system SHALL derive selected MCP allow patterns as `<sanitized-name>_*` (replacing characters outside `[a-zA-Z0-9_-]` with `_`) and apply them to Scout, `chat-research-worker`, and Build-backed Write. Empty and case-insensitive `hindsight` namespaces SHALL add no pattern. Native Context Mode plugin tools (`ctx_*`) SHALL be allowed for those roles regardless of MCP preferences; Hindsight permissions SHALL remain separately gated.

#### Scenario: Selected hyphenated server is allowed
- **WHEN** Chat preferences select `pdf-reader` and the server exposes `pdf-reader_read_file`
- **THEN** Scout, `chat-research-worker`, and Write SHALL allow `pdf-reader_*`
- **AND** the hyphen SHALL remain unchanged in the pattern

#### Scenario: Server name is sanitized for its tool namespace
- **WHEN** Chat selects a server whose name contains characters outside `[a-zA-Z0-9_-]`
- **THEN** the system SHALL replace each such character with `_` before constructing its `<namespace>_*` pattern

#### Scenario: Empty sanitized namespace is not granted
- **WHEN** a selected server name sanitizes to an empty namespace
- **THEN** the system SHALL NOT add a wildcard MCP tool pattern for that server

#### Scenario: Context Mode plugin tools remain available
- **WHEN** the context-mode plugin's native `ctx_*` tools are present
- **THEN** Scout, `chat-research-worker`, and Write SHALL allow `ctx_*` independent of MCP selections

#### Scenario: Context-mode MCP namespace follows normal selection
- **WHEN** Chat selects the `context-mode` MCP server
- **THEN** Scout, `chat-research-worker`, and Write SHALL allow `context-mode_*`
- **AND** the `ctx_*` plugin allowance SHALL remain independent of that MCP selection

#### Scenario: Unselected server tools remain denied
- **WHEN** an MCP server is not selected in Chat preferences
- **THEN** no tool pattern for that server SHALL be added to Scout, `chat-research-worker`, or Write
- **AND** its tools SHALL remain denied by the existing default-deny policy

#### Scenario: Reserved Hindsight namespace is not granted by MCP selection
- **WHEN** Chat selects an MCP server whose sanitized name is `hindsight`, regardless of letter case
- **THEN** the system SHALL NOT add `hindsight_*` to any role's MCP-derived permissions
- **AND** `chat-research-worker` SHALL retain no Hindsight tool permission from the MCP selection
- **AND** Scout and Write SHALL remain subject to the separate Hindsight identity, inventory, backend, capability, confirmation, and retention gates

#### Scenario: Existing role boundaries remain in force
- **WHEN** a selected MCP tool is available to a research role
- **THEN** shell/process, Scout and worker edit, arbitrary delegation, and unknown tools SHALL remain denied
- **AND** Write SHALL retain only its existing workspace-scoped edit boundary without agent-level Bash or task execution

#### Scenario: Selection change takes effect without a manual restart
- **WHEN** saving Chat MCP preferences changes the derived selected tool-pattern set
- **THEN** the host SHALL reconnect once through the serialized sandbox-controller path, deferred until no session is busy
- **AND** multiple changes while busy SHALL coalesce into one reconnect using the latest stored preferences
- **AND** returning to the launch-time pattern set before idle SHALL cancel the pending reconnect
- **AND** a successful reconnect that applies the latest preferences or provider disposal SHALL clear pending state
- **AND** saving preferences that leave the derived pattern set unchanged SHALL NOT reconnect
- **AND** live `connectMcp` and `disconnectMcp` controls SHALL remain unchanged
