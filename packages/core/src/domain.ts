/**
 * @opencode-chat/core - Domain types
 *
 * Agent/platform-independent types representing the application's domain.
 * These types are shaped to match the actual data flowing through the system
 * (originally from @opencode-ai/sdk) so that the webview can consume them
 * without depending on any specific agent SDK.
 */

// ============================================================
// Chat Session
// ============================================================

export type ChatSession = {
  id: string;
  title: string;
  parentID?: string;
  share?: { url: string };
  revert?: unknown;
  summary?: {
    additions: number;
    deletions: number;
    files: number;
    diffs?: FileDiff[];
  };
  tokens?: {
    total?: number;
    input: number;
    output: number;
    reasoning: number;
    cache: { read: number; write: number };
  };
  time: {
    created: number;
    updated: number;
    compacting?: number;
  };
  version?: string;
  projectID?: string;
  directory?: string;
};

// ============================================================
// Chat Message
// ============================================================

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  sessionID: string;
  time: {
    created: number;
    completed?: number;
  };
  // assistant-specific fields (optional on user messages)
  parentID?: string;
  modelID?: string;
  providerID?: string;
  model?: { providerID: string; modelID: string };
  cost?: number;
  tokens?: {
    input: number;
    output: number;
    reasoning: number;
    cache: { read: number; write: number };
  };
  error?: unknown;
  summary?: unknown;
  agent?: string;
  finish?: unknown;
  mode?: string;
  path?: { cwd: string; root: string };
  system?: unknown;
  tools?: unknown;
};

// ============================================================
// Message Parts
// ============================================================

export type TextPart = {
  id: string;
  sessionID: string;
  messageID: string;
  type: "text";
  text: string;
  synthetic?: boolean;
  ignored?: boolean;
  time?: unknown;
  metadata?: unknown;
};

export type ReasoningPart = {
  id: string;
  sessionID: string;
  messageID: string;
  type: "reasoning";
  text: string;
  time?: { start: number; end?: number };
  metadata?: unknown;
};

export type ToolStatePending = { status: "pending" };
export type ToolStateRunning = {
  status: "running";
  input: unknown;
  title?: string;
  metadata?: unknown;
};
export type ToolStateCompleted = {
  status: "completed";
  input: unknown;
  output: unknown;
  title?: string;
  metadata?: unknown;
};
export type ToolStateError = {
  status: "error";
  input: unknown;
  error: string;
  title?: string;
  metadata?: unknown;
};

export type ToolState = ToolStatePending | ToolStateRunning | ToolStateCompleted | ToolStateError;

export type ToolPart = {
  id: string;
  sessionID: string;
  messageID: string;
  type: "tool";
  callID: string;
  tool: string;
  state: ToolState;
  metadata?: unknown;
};

export type FilePart = {
  id: string;
  sessionID: string;
  messageID: string;
  type: "file";
  url: string;
  filename: string;
  mime: string;
  description?: string;
  mention?: { start: number; end: number; text: string };
};

export type StepStartPart = {
  id: string;
  sessionID: string;
  messageID: string;
  type: "step-start";
};

export type StepFinishPart = {
  id: string;
  sessionID: string;
  messageID: string;
  type: "step-finish";
  tokens?: { input: number; output: number };
};

export type AgentPart = {
  id: string;
  sessionID: string;
  messageID: string;
  type: "agent";
  name: string;
};

export type SkillPart = {
  id: string;
  sessionID: string;
  messageID: string;
  type: "skill";
  skillID: string;
  name: string;
};

export type SubtaskPart = {
  id: string;
  sessionID: string;
  messageID: string;
  type: "subtask";
  prompt: string;
  description?: string;
  agent?: string;
  model?: { providerID: string; modelID: string };
  input: unknown;
  metadata?: unknown;
};

export type SnapshotPart = {
  id: string;
  sessionID: string;
  messageID: string;
  type: "snapshot";
  snapshot: string;
};

export type PatchPart = {
  id: string;
  sessionID: string;
  messageID: string;
  type: "patch";
  diff: string;
};

export type RetryPart = {
  id: string;
  sessionID: string;
  messageID: string;
  type: "retry";
};

export type CompactionPart = {
  id: string;
  sessionID: string;
  messageID: string;
  type: "compaction";
};

/** Union of all message part types */
export type MessagePart =
  | TextPart
  | ReasoningPart
  | ToolPart
  | FilePart
  | StepStartPart
  | StepFinishPart
  | AgentPart
  | SkillPart
  | SubtaskPart
  | SnapshotPart
  | PatchPart
  | RetryPart
  | CompactionPart;

export type ChatMessageWithParts = {
  info: ChatMessage;
  parts: MessagePart[];
};

// ============================================================
// Agent Events (SSE stream)
// ============================================================

export type AgentEvent =
  | {
      type: "catalog.changed";
      properties: Record<string, never>;
    }
  | {
      type: "server.connected";
      properties: Record<string, never>;
    }
  | {
      type: "session.updated";
      properties: { sessionID: string; info: ChatSession };
    }
  | {
      type: "session.created";
      properties: { info: ChatSession };
    }
  | {
      type: "session.deleted";
      properties: { info: Pick<ChatSession, "id"> };
    }
  | {
      type: "session.status";
      properties: { sessionID: string; status: { type: "busy" | "idle" } };
    }
  | {
      type: "session.diff";
      properties: { sessionID: string; diff: FileDiff[] };
    }
  | {
      type: "session.error";
      properties: { sessionID: string; error: string };
    }
  | {
      type: "message.updated";
      properties: { sessionID: string; info: ChatMessage; parts?: MessagePart[] };
    }
  | {
      type: "message.removed";
      properties: { sessionID: string; messageID: string };
    }
  | {
      type: "message.part.updated";
      properties: { sessionID: string; part: MessagePart };
    }
  | {
      type: "message.part.removed";
      properties: { sessionID: string; partID: string };
    }
  | {
      type: "permission.asked";
      properties: Permission;
    }
  | {
      type: "permission.replied";
      properties: { sessionID: string; requestID: string; reply: PermissionResponse };
    }
  | {
      type: "todo.updated";
      properties: { sessionID: string; todos: TodoItem[] };
    }
  | {
      type: "question.asked";
      properties: QuestionRequest;
    }
  | {
      type: "question.replied";
      properties: { sessionID: string; requestID: string };
    }
  | {
      type: "question.rejected";
      properties: { sessionID: string; requestID: string };
    }
  | {
      type: "file.edited";
      properties: { sessionID: string; file: string };
    }
  | {
      type: "session.next.context.updated";
      properties: { sessionID: string; text: string };
    }
  | {
      type: "session.next.step.ended";
      properties: {
        sessionID: string;
        tokens: {
          input: number;
          output: number;
          reasoning: number;
          cache: { read: number; write: number };
        };
      };
    }
  | {
      type: "session.next.compaction.started";
      properties: { sessionID: string; messageID: string; timestamp: number };
    }
  | {
      type: "session.next.compaction.ended";
      properties: { sessionID: string; text: string; recent: string };
    }
  | {
      type: "session.next.reasoning.started";
      properties: { sessionID: string; assistantMessageID: string; reasoningID: string };
    }
  | {
      type: "session.next.reasoning.delta";
      properties: { sessionID: string; assistantMessageID: string; reasoningID: string; delta: string };
    }
  | {
      type: "session.next.reasoning.ended";
      properties: { sessionID: string; assistantMessageID: string; reasoningID: string; text: string };
    }
  | {
      type: "message.part.delta";
      properties: { sessionID: string; messageID: string; partID: string; field: string; delta: string };
    }
  | {
      type: "session.compacted";
      properties: { sessionID: string };
    };

// ============================================================
// Model Reference
// ============================================================

export type ModelRef = {
  providerID: string;
  modelID: string;
};

/**
 * Optional explicit model effort/variant selection.
 *
 * The id is provider-specific (e.g., "low", "medium", "high", "max",
 * "minimal", "xhigh", "none") and is not a fixed union; it is read from
 * server-provided model metadata (`ModelInfo.variants`).
 *
 * An unset (omitted) value means "use opencode default behavior" — payload
 * producers must omit `variant` from the wire request in that case so the
 * server applies its own default rather than the GUI's.
 */
export type ModelVariantRef = {
  id: string;
  label?: string;
  disabled?: boolean;
};

// ============================================================
// Permissions
// ============================================================

export type Permission = {
  id: string;
  sessionID: string;
  permission: string;
  patterns: string[];
  metadata: Record<string, unknown>;
  always: string[];
  tool?: {
    messageID: string;
    callID: string;
  };
};

export type PermissionResponse = "once" | "always" | "reject";

// ============================================================
// Questions (AI → User interactive questions)
// ============================================================

export type QuestionOption = {
  label: string;
  description: string;
};

export type QuestionInfo = {
  question: string;
  header: string;
  options: QuestionOption[];
  multiple?: boolean;
  custom?: boolean;
};

export type QuestionRequest = {
  id: string;
  sessionID: string;
  questions: QuestionInfo[];
  tool?: {
    messageID: string;
    callID: string;
  };
};

export type QuestionAnswer = string[];

// ============================================================
// File Attachment (local files for message context)
// ============================================================

export type FileAttachment = {
  filePath: string;
  fileName: string;
};

export type ExtractedAttachment = {
  name: string;
  text: string;
};

export type AttachmentReadFailureReason = "cannot-read" | "no-text" | "too-large" | "too-long" | "timeout";

// ============================================================
// File Diff
// ============================================================

export type FileDiff = {
  file: string;
  before: string;
  after: string;
  additions: number;
  deletions: number;
  /**
   * Set when the native patch cannot be turned into file contents (binary, or capped/partial/ambiguous).
   * `before`/`after` are then empty and must not be rendered as content.
   */
  contentUnavailable?: "binary" | "unavailable";
};

// ============================================================
// Todo
// ============================================================

export type TodoItem = {
  id: string;
  content: string;
  status: string;
  priority: string;
};

// ============================================================
// Providers & Models
// ============================================================

export type ProviderInfo = {
  id: string;
  name: string;
  env: string[];
  api?: string;
  npm?: string;
  models: Record<string, ModelInfo>;
};

export type ModelInfo = {
  id: string;
  name: string;
  release_date?: string;
  attachment?: boolean;
  /** Native input modalities advertised by the OpenCode model catalog. */
  inputModalities?: string[];
  reasoning?: boolean;
  temperature?: boolean;
  tool_call?: boolean;
  cost?: {
    input: number;
    output: number;
    cache_read?: number;
    cache_write?: number;
  };
  limit: { context: number; output: number };
  status?: string;
  experimental?: boolean;
  options?: Record<string, unknown>;
  /**
   * Opaque server-provided map of model variant ids to their config bag.
   * The GUI treats values as opaque — it only needs the keys (variant ids)
   * to populate effort choices and the disabled flag for filtering.
   */
  variants?: Record<string, Record<string, unknown>>;
};

export type AllProvidersData = {
  all: ProviderInfo[];
  default: Record<string, string>;
  connected: string[];
};

export type MemoryProviderState = "unavailable" | "configured" | "available" | "partial" | "blocked" | "error";

export type MemoryProviderCapabilities = {
  retain: boolean;
  recall: boolean;
  reflect: boolean;
  /** Whether the provider can retain completed companion sessions automatically. */
  automaticSessionRetention?: boolean;
};

export type MemoryProviderStatus = {
  id: string;
  displayName: string;
  state: MemoryProviderState;
  capabilities: MemoryProviderCapabilities;
  reason?: string;
  /** Provider-neutral lifecycle state; provider details are intentionally omitted. */
  automaticSessionRetention?: MemoryAutomaticRetentionStatus;
};

export type MemoryOperation = "retain" | "recall" | "reflect";

export type MemoryCapabilities = {
  retain: boolean;
  recall: boolean;
  reflect: boolean;
  automaticSessionRetention: boolean;
};

export type MemoryAutomaticRetentionState = "active" | "disabled" | "unavailable" | "blocked" | "error";

export type MemoryAutomaticRetentionStatus = {
  state: MemoryAutomaticRetentionState;
  reason?: string;
};

export type MemoryProviderDescriptor = {
  id: string;
  displayName: string;
  capabilities: MemoryCapabilities;
  requiresNetwork: boolean;
  requiresLocalRuntime: boolean;
};

// ============================================================
// Memory Retention
// ============================================================

/** Provider-neutral controls for an explicitly requested durable write. */
export type MemoryRetentionPolicy = {
  enabled: boolean;
  requireConfirmation: boolean;
  automaticSessionRetention: boolean;
};

export const DEFAULT_MEMORY_RETENTION_POLICY: Readonly<MemoryRetentionPolicy> = Object.freeze({
  enabled: true,
  requireConfirmation: true,
  automaticSessionRetention: true,
});

export type MemoryRetentionState =
  | "disabled"
  | "awaiting-confirmation"
  | "available"
  | "blocked"
  | "unavailable"
  | "error";

export type MemoryRetentionStatus = {
  policy: MemoryRetentionPolicy;
  state: MemoryRetentionState;
  reason?: string;
  /** Automatic lifecycle retention is separate from explicit retention state. */
  automaticSessionRetention?: MemoryAutomaticRetentionStatus;
};

// ============================================================
// Agent Info
// ============================================================

export type AgentInfo = {
  name: string;
  description?: string;
  mode?: string;
  builtIn?: boolean;
  color?: string;
};

export type SkillInfo = {
  name: string;
  description?: string;
  location?: string;
};

export type BundledResourceMetadata = {
  source: "bundled";
  type: "skill" | "command";
  name: string;
  description: string;
};

export type BundledCommandInvocation = {
  name: string;
  arguments: string;
};

// ============================================================
// App Config & Paths
// ============================================================

export type AppConfig = Record<string, unknown>;

export type AppPaths = {
  home?: string;
  config: string;
  state: string;
  directory: string;
};

export type ChatSandboxMode = "inherit" | "on" | "off";

export type ChatSandboxSettings = {
  mode: ChatSandboxMode;
  allowNetwork: boolean;
};

export type ChatSandboxStatus = ChatSandboxSettings & {
  enabled: boolean;
  inherited: boolean;
  applying: boolean;
  managed: boolean;
  supported: boolean;
  error?: string;
};

// ============================================================
// Send Message Options
// ============================================================

export type SendMessageOptions = {
  /** Native user-message ID used to bind a private ephemeral context brief to this turn. */
  turnID?: string;
  model?: ModelRef;
  /**
   * Optional explicit effort/variant override. When omitted, payload
   * producers must NOT include a `variant` field on the wire request so
   * the opencode server applies its own default behavior.
   */
  effort?: ModelVariantRef;
  files?: FileAttachment[];
  /** Host-extracted documents preserved as native inline text file parts. */
  extractedAttachments?: readonly ExtractedAttachment[];
  agent?: string;
  primaryAgent?: string;
  skill?: string;
  bundledCommand?: BundledCommandInvocation;
  /**
   * Optional system prompt override. When provided, this is appended to the
   * assembled system prompt sent to the LLM (after agent prompt, environment
   * context, skills, MCP instructions, and AGENTS.md). The opencode chat
   * companion uses this to inject chat-specific behaviour context when the
   * primary agent is "plan".
   */
  system?: string;
};

// ============================================================
// MCP
// ============================================================

export type McpServerLifecycle =
  | "connected"
  | "disabled"
  | "failed"
  | "needs_auth"
  | "needs_client_registration"
  | "unknown";

export type McpServerStatus = {
  connected: boolean; // true iff status === "connected"
  status: McpServerLifecycle;
  error?: string;
  tools?: string[];
};

export type McpStatus = Record<string, McpServerStatus>;

// ============================================================
// Tool
// ============================================================

export type ToolListItem = {
  id: string;
  description?: string;
  parameters?: unknown;
};

// ============================================================
// Disposable
// ============================================================

export type Disposable = {
  dispose(): void;
};
