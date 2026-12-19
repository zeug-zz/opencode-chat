/**
 * @opencode-chat/core - Protocol Types
 *
 * Message types for UI <-> Host communication.
 * These define the protocol used between the webview (React UI) and the
 * host process (VS Code extension host, Electron main process, etc.).
 */

import type { AgentCapabilities } from "./agent.interface";
import type {
  AgentEvent,
  AgentInfo,
  AllProvidersData,
  AppPaths,
  AttachmentReadFailureReason,
  BundledCommandInvocation,
  BundledResourceMetadata,
  ChatMessageWithParts,
  ChatSandboxSettings,
  ChatSandboxStatus,
  ChatSession,
  FileAttachment,
  FileDiff,
  McpStatus,
  MemoryProviderStatus,
  ModelRef,
  ModelVariantRef,
  PermissionResponse,
  ProviderInfo,
  QuestionAnswer,
  SkillInfo,
  TodoItem,
} from "./domain";
import type { ReasoningAssistStage, ReasoningAssistSummary } from "./reasoning-assist";
import type { ReasoningReviewProgressStage, ReasoningReviewRuntime, ReasoningReviewSummary } from "./reasoning-review";

// ============================================================
// UI -> Host
// ============================================================

export type UIToHostMessage =
  // --- Lifecycle ---
  | { type: "ready" }

  // --- Session operations (via agent) ---
  | { type: "createSession"; title?: string }
  | { type: "selectSession"; sessionId: string }
  | { type: "deleteSession"; sessionId: string }
  | { type: "forkSession"; sessionId: string; messageId?: string }
  | { type: "shareSession"; sessionId: string }
  | { type: "unshareSession"; sessionId: string }
  | {
      type: "compressSession";
      sessionId: string;
      model?: ModelRef;
    }
  | {
      type: "undoSession";
      sessionId: string;
      messageId: string;
    }
  | { type: "redoSession"; sessionId: string }

  // --- Message operations (via agent) ---
  | {
      type: "sendMessage";
      sessionId: string;
      text: string;
      model?: ModelRef;
      /**
       * Optional explicit effort/variant override. When omitted, the
       * extension host MUST NOT include a `variant` key on the wire
       * request so the opencode server applies its own default.
       */
      effort?: ModelVariantRef;
      files?: FileAttachment[];
      agent?: string;
      primaryAgent?: string;
      skill?: string;
      bundledCommand?: BundledCommandInvocation;
      /**
       * Optional system prompt override. When sent from the webview, the
       * extension host merges this into the promptAsync call. If omitted,
       * the extension host auto-injects the Scout chat prompt or the Write
       * report-authoring prompt based on the selected primary agent.
       */
      system?: string;
    }
  | {
      type: "editAndResend";
      sessionId: string;
      messageId: string;
      text: string;
      model?: ModelRef;
      /**
       * Optional explicit effort/variant override, mirrored from
       * `sendMessage` so the edit-and-resend path preserves the same
       * explicit effort behavior as a normal send.
       */
      effort?: ModelVariantRef;
      files?: FileAttachment[];
      primaryAgent?: string;
      system?: string;
    }
  | { type: "abort"; sessionId: string }

  // --- Reasoning review preference ---
  | {
      type: "setReasoningReviewPreference";
      /**
       * Bounded preference patch. Only the present keys are written: the user
       * toggle writes the Global preference and the workspace opt-out writes
       * the Workspace target. No runtime, executable, or path data is carried.
       */
      preference: { userEnabled?: boolean; workspaceOptOut?: boolean };
    }
  | {
      type: "requestReasoningReview";
      sessionId: string;
      messageId: string;
      requestId: string;
    }
  | {
      type: "cancelReasoningReview";
      sessionId: string;
      messageId: string;
      requestId: string;
    }

  // --- Shell (via agent) ---
  | {
      type: "executeShell";
      sessionId: string;
      command: string;
      model?: ModelRef;
      // NOTE: effort is intentionally NOT carried on executeShell in
      // this change. The opencode SDK 1.2.17 `client.session.shell(...)`
      // body has no `variant` field, so shell sends continue to use
      // { providerID, modelID } only.
    }

  // --- Permissions (via agent) ---
  | {
      type: "replyPermission";
      sessionId: string;
      permissionId: string;
      response: PermissionResponse;
    }

  // --- Questions (via agent) ---
  | {
      type: "replyQuestion";
      requestId: string;
      answers: QuestionAnswer[];
    }
  | {
      type: "rejectQuestion";
      requestId: string;
    }

  // --- Data retrieval (via agent) ---
  | { type: "listSessions" }
  | { type: "getMessages"; sessionId: string }
  | { type: "getProviders" }
  | { type: "getSessionDiff"; sessionId: string }
  | { type: "getSessionTodos"; sessionId: string }
  | { type: "getChildSessions"; sessionId: string }
  | { type: "getAgents" }
  | { type: "getSkills" }

  // --- Model config ---
  | { type: "setModel"; model: string }

  // --- Platform operations ---
  | { type: "getOpenEditors" }
  | { type: "searchWorkspaceFiles"; query: string }
  | { type: "openConfigFile"; filePath: string }
  | { type: "openTerminal" }
  | {
      type: "openDiffEditor";
      filePath: string;
      before: string;
      after: string;
    }
  | { type: "copyToClipboard"; text: string }
  | { type: "openFile"; filePath: string; line?: number }

  // --- MCP ---
  | { type: "getMcpStatus" }
  | { type: "connectMcp"; server: string }
  | { type: "disconnectMcp"; server: string }
  | { type: "setMcpPrefs"; prefs: Record<string, boolean> }

  // --- Chat sandbox ---
  | { type: "setChatSandboxSettings"; settings: ChatSandboxSettings }

  // --- Legacy (kept during migration) ---
  | {
      type: "revertToMessage";
      sessionId: string;
      messageId: string;
    };

// ============================================================
// Host -> UI
// ============================================================

export type HostToUIMessage =
  // --- Initialization ---
  | {
      type: "init";
      capabilities: AgentCapabilities;
      locale: string;
      paths: AppPaths;
    }

  // --- Legacy messages (kept during migration, to be removed after Phase 2.7) ---
  | {
      type: "toolConfig";
      paths: { home: string; config: string; state: string; directory: string };
    }
  | { type: "locale"; vscodeLanguage: string }

  // --- Agent events (SSE forwarding) ---
  | { type: "event"; event: AgentEvent }

  // --- Sessions ---
  | { type: "sessions"; sessions: ChatSession[] }
  | { type: "activeSession"; session: ChatSession | null }
  | { type: "queuedPrompts"; sessionId: string; count: number }
  | { type: "memoryStatus"; status: MemoryProviderStatus }

  // --- Messages ---
  | {
      type: "messages";
      sessionId: string;
      messages: ChatMessageWithParts[];
    }

  // --- Providers & models ---
  | {
      type: "providers";
      providers: ProviderInfo[];
      allProviders: AllProvidersData;
      default: Record<string, string>;
      configModel?: string;
      workspaceModel?: string;
    }
  | {
      type: "attachmentReadFailed";
      fileName: string;
      reason: AttachmentReadFailureReason;
    }
  | {
      type: "modelUpdated";
      model: string;
      default: Record<string, string>;
    }

  // --- Session metadata ---
  | { type: "sessionDiff"; sessionId: string; diffs: FileDiff[] }
  | { type: "sessionTodos"; sessionId: string; todos: TodoItem[] }
  | {
      type: "childSessions";
      sessionId: string;
      children: ChatSession[];
    }

  // --- Agent list ---
  | { type: "agents"; agents: AgentInfo[] }
  | { type: "skills"; skills: SkillInfo[] }
  | { type: "bundledResources"; resources: BundledResourceMetadata[] }

  // --- Platform data ---
  | { type: "openEditors"; files: FileAttachment[] }
  | { type: "activeEditor"; file: FileAttachment | null }
  | { type: "workspaceFiles"; files: FileAttachment[] }

  // --- MCP ---
  | { type: "mcpStatus"; status: McpStatus }
  | { type: "mcpPrefs"; prefs: Record<string, boolean>; locked: string[] }

  // --- Chat sandbox ---
  | { type: "chatSandboxStatus"; status: ChatSandboxStatus }

  // --- Reasoning review runtime and preference ---
  | { type: "reasoningRuntime"; runtime: ReasoningReviewRuntime }
  | {
      type: "reasoningReviewPreference";
      /**
       * Host-resolved bounded preference. `effective` is the composed
       * `userEnabled && !workspaceOptOut && runtime available` state.
       */
      preference: { userEnabled: boolean; workspaceOptOut: boolean; effective: boolean };
    }
  | {
      type: "reasoningReviewProgress";
      sessionId: string;
      messageId: string;
      requestId: string;
      stage: ReasoningReviewProgressStage;
    }
  | {
      type: "reasoningReviewResult";
      sessionId: string;
      messageId: string;
      requestId: string;
      summary: ReasoningReviewSummary;
    }
  | {
      type: "reasoningReviewCancelled";
      sessionId: string;
      messageId: string;
      requestId: string;
    }

  // --- Prompt-scoped reasoning assist ---
  | {
      type: "reasoningAssistProgress";
      sessionId: string;
      promptToken: string;
      stage: ReasoningAssistStage;
    }
  | {
      type: "reasoningAssistSummary";
      sessionId: string;
      promptToken: string;
      summary: ReasoningAssistSummary;
    }
  /** The token prevents a stale preflight from clearing a newer prompt row. */
  | {
      type: "reasoningAssistCleared";
      sessionId: string;
      promptToken: string;
    };
