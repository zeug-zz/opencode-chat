import type {
  AgentCapabilities,
  AgentEvent,
  AgentInfo,
  AttachmentReadFailureReason,
  BundledResourceMetadata,
  ChatSandboxSettings,
  ChatSandboxStatus,
  ChatSession,
  SkillInfo,
  TodoItem,
} from "@opencode-chat/core";
import { useCallback, useEffect, useRef, useState } from "react";
import { EmptyState } from "./components/molecules/EmptyState";
import { FileChangesHeader } from "./components/molecules/FileChangesHeader";
import { TodoHeader } from "./components/molecules/TodoHeader";
import { ChatHeader } from "./components/organisms/ChatHeader";
import { InputArea } from "./components/organisms/InputArea";
import type { GuidanceItem } from "./components/organisms/InputArea/guidance";
import { MessagesArea } from "./components/organisms/MessagesArea";
import { PermissionQueue } from "./components/organisms/PermissionView";
import { SessionList } from "./components/organisms/SessionList";
import { AppContextProvider, type AppContextValue } from "./contexts/AppContext";
import { useFileChanges } from "./hooks/useFileChanges";
import { useLocale } from "./hooks/useLocale";
import { useMcp } from "./hooks/useMcp";
import { useMessages } from "./hooks/useMessages";
import { usePermissions } from "./hooks/usePermissions";
import { resolveAvailableModelSelection, useProviders } from "./hooks/useProviders";
import { useQuestions } from "./hooks/useQuestions";
import { useReasoningAssist } from "./hooks/useReasoningAssist";
import type { ReasoningReviewPreferencePatch } from "./hooks/useReasoningReview";
import { useReasoningReview } from "./hooks/useReasoningReview";
import { useSession } from "./hooks/useSession";
import { useSoundNotification } from "./hooks/useSoundNotification";
import { LocaleProvider } from "./locales";
import type { FileAttachment, HostToUIMessage, UIToHostMessage } from "./vscode-api";
import { getPersistedState, postMessage, setPersistedState } from "./vscode-api";

// re-export for consumers that import from App.tsx
export type { MessageWithParts } from "./hooks/useMessages";

function formatK(n: number): string {
  if (n >= 1000) {
    const k = n / 1000;
    return k % 1 === 0 ? `${k}K` : `${k.toFixed(1)}K`;
  }
  return String(n);
}

function formatContextMemory(tokens: number, limit?: number): string {
  if (!limit || limit <= 0) return formatK(tokens);
  return `${formatK(tokens)} (${Math.min(100, Math.round((tokens / limit) * 100))}%)`;
}

function isZeroContextText(text: string): boolean {
  return /^0(?:\.0+)?K?\s*(?:\(0%\))?$/.test(text.trim());
}

function getContextTokenCount(tokens?: { input: number; cache: { read: number } }): number {
  if (!tokens) return 0;
  const contextTokens = tokens.input + tokens.cache.read;
  return Number.isFinite(contextTokens) ? contextTokens : 0;
}

function getContextTokenSignature(tokens: { input: number; cache: { read: number } }): string {
  return `${tokens.input}:${tokens.cache.read}`;
}

export function App() {
  const activeSessionRef = useRef<ChatSession | null>(null);
  const session = useSession(activeSessionRef);
  activeSessionRef.current = session.activeSession;

  const msg = useMessages(activeSessionRef);
  const prov = useProviders();
  const perm = usePermissions(activeSessionRef);
  const quest = useQuestions(activeSessionRef);
  const locale = useLocale();
  const fileChanges = useFileChanges(activeSessionRef);
  const sound = useSoundNotification(activeSessionRef);
  const review = useReasoningReview();
  const {
    runtime: reasoningReviewRuntime,
    preference: reasoningReviewPreference,
    reviews: reasoningReviews,
    updatePreference: updateReasoningReviewPreference,
    requestReview: requestReasoningReview,
    cancelReview: cancelReasoningReview,
    clearReviews: clearReasoningReviews,
    handleHostMessage: handleReasoningReviewHostMessage,
  } = review;
  const handleReasoningReviewPreferenceChange = useCallback(
    (patch: ReasoningReviewPreferencePatch) => {
      updateReasoningReviewPreference(patch);
    },
    [updateReasoningReviewPreference],
  );
  const assist = useReasoningAssist();
  const {
    handleHostMessage: handleReasoningAssistHostMessage,
    clearPendingOnSessionChange: clearPendingReasoningAssist,
    anchorUnanchoredRows: anchorUnanchoredReasoningAssistRows,
  } = assist;
  // セッション切替時は未確定のアシスト行を破棄し、適用済みの要約行だけを残す
  useEffect(() => {
    clearPendingReasoningAssist();
  }, [session.activeSession?.id, clearPendingReasoningAssist]);
  useEffect(() => {
    clearReasoningReviews();
  }, [session.activeSession?.id, clearReasoningReviews]);
  // プリフライトは送信直後に進捗を公開するため、その時点では対応するユーザー
  // メッセージがまだ届いていないことがある。プロンプトが届いたら、アンカーの
  // 無い行をそのメッセージへ固定する（対象が無ければ state は変わらない）。
  useEffect(() => {
    const sessionId = session.activeSession?.id;
    if (!sessionId) return;
    const lastMessage = msg.messages[msg.messages.length - 1];
    if (lastMessage?.info.role !== "user") return;
    anchorUnanchoredReasoningAssistRows(sessionId, lastMessage.info.id);
  }, [session.activeSession?.id, msg.messages, anchorUnanchoredReasoningAssistRows]);
  const [showAllThinking, setShowAllThinking] = useState(() => getPersistedState()?.showAllThinking ?? false);
  const handleShowAllThinkingChange = useCallback((value: boolean) => {
    setShowAllThinking(value);
    setPersistedState({ ...getPersistedState(), showAllThinking: value });
  }, []);

  useEffect(() => {
    setContextMemory("");
    contextSourceRef.current = null;
    awaitingCompactionContextRef.current = null;
  }, [session.activeSession?.id]);

  // Extension Host → Webview メッセージでのみ更新される単純なステート
  const [openEditors, setOpenEditors] = useState<FileAttachment[]>([]);
  const [activeEditorFile, setActiveEditorFile] = useState<FileAttachment | null>(null);
  const [workspaceFiles, setWorkspaceFiles] = useState<FileAttachment[]>([]);
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [childSessions, setChildSessions] = useState<ChatSession[]>([]);
  const [agents, setAgents] = useState<AgentInfo[]>([]);
  const [skills, setSkills] = useState<SkillInfo[]>([]);
  const [bundledResources, setBundledResources] = useState<BundledResourceMetadata[]>([]);
  const [selectedPrimaryAgent, setSelectedPrimaryAgent] = useState<string | null>(null);
  const [openCodePaths, setOpenCodePaths] = useState<{
    home?: string;
    config: string;
    state: string;
    directory: string;
  } | null>(null);

  const [capabilities, setCapabilities] = useState<AgentCapabilities | undefined>(undefined);
  const [chatSandboxStatus, setChatSandboxStatus] = useState<ChatSandboxStatus | null>(null);
  const [queuedPromptCount, setQueuedPromptCount] = useState(0);
  const [attachmentFailure, setAttachmentFailure] = useState<{
    fileName: string;
    reason: AttachmentReadFailureReason;
  } | null>(null);

  useEffect(() => {
    setAttachmentFailure(null);
  }, [session.activeSession?.id]);

  useEffect(() => {
    setQueuedPromptCount(0);
  }, [session.activeSession?.id]);

  const handleChatSandboxSettingsChange = useCallback((settings: ChatSandboxSettings) => {
    const message: Extract<UIToHostMessage, { type: "setChatSandboxSettings" }> = {
      type: "setChatSandboxSettings",
      settings,
    };
    postMessage(message);
  }, []);

  const mcp = useMcp(capabilities);
  const { handleMcpPrefs, handleMcpStatus } = mcp;

  const [contextMemory, setContextMemory] = useState<string>("");
  const awaitingCompactionContextRef = useRef<string | null>(null);
  const contextSourceRef = useRef<
    | { kind: "server"; assistantMessageId: string | null; stepSnapshotSignature: string | null }
    | { kind: "assistant" | "step" }
    | null
  >(null);
  const latestMessagesRef = useRef(msg.messages);
  latestMessagesRef.current = msg.messages;

  const updateContextDisplay = useCallback(
    (tokens: number) => {
      if (tokens <= 0) return;
      const provider = prov.providers.find((p) => p.id === prov.selectedModel?.providerID);
      const model = provider?.models[prov.selectedModel?.modelID ?? ""];
      setContextMemory(formatContextMemory(tokens, model?.limit?.context));
    },
    [prov.providers, prov.selectedModel],
  );

  useEffect(() => {
    const sessionId = session.activeSession?.id;
    if (!sessionId) return;
    if (awaitingCompactionContextRef.current === sessionId) return;
    if (contextSourceRef.current?.kind === "server") return;

    let latestAssistantContext = 0;
    for (const message of [...msg.messages].reverse()) {
      if (message.info.sessionID !== sessionId || message.info.role !== "assistant") continue;
      latestAssistantContext = getContextTokenCount(message.info.tokens);
      if (latestAssistantContext > 0) break;
    }
    if (latestAssistantContext <= 0) return;

    contextSourceRef.current = { kind: "assistant" };
    updateContextDisplay(latestAssistantContext);
  }, [session.activeSession?.id, msg.messages, updateContextDisplay]);

  const handleOpenConfigFile = useCallback((filePath: string) => {
    postMessage({ type: "openConfigFile", filePath });
  }, []);

  const handleOpenTerminal = useCallback(() => {
    postMessage({ type: "openTerminal" });
  }, []);

  // SSE event handler — dispatches to domain-specific hooks
  // activeSessionRef を使うことで session.activeSession（オブジェクト参照）への依存を排除し、
  // handleEvent を安定した参照に保つ。これにより useEffect の不要な再登録を防ぐ。
  const handleEvent = useCallback(
    (event: AgentEvent) => {
      session.handleSessionEvent(event);
      msg.handleMessageEvent(event);
      perm.handlePermissionEvent(event);
      quest.handleQuestionEvent(event);
      fileChanges.handleFileChangeEvent(event);
      sound.handleSoundEvent(event);

      const currentSession = activeSessionRef.current;

      // file.edited イベント時にセッション差分を再取得する
      if (event.type === "file.edited" && currentSession && event.properties.sessionID === currentSession.id) {
        postMessage({ type: "getSessionDiff", sessionId: currentSession.id });
      }

      // todo.updated イベント時にアクティブセッションの Todo を更新する
      if (event.type === "todo.updated" && event.properties.sessionID === currentSession?.id) {
        setTodos(event.properties.todos as TodoItem[]);
      }

      // session.created イベント時にアクティブセッションの子セッションを再取得する
      // （サブエージェントが起動すると子セッションが作成されるため）
      if (event.type === "session.created" && currentSession) {
        postMessage({ type: "getChildSessions", sessionId: currentSession.id });
      }

      // --- コンテキストメモリ表示 ---
      if (event.type === "session.next.compaction.started" && event.properties.sessionID === currentSession?.id) {
        awaitingCompactionContextRef.current = event.properties.sessionID;
        contextSourceRef.current = null;
        setContextMemory("");
      }

      if (event.type === "session.next.context.updated" && event.properties.sessionID === currentSession?.id) {
        if (!isZeroContextText(event.properties.text)) {
          // Server text is authoritative for this update. Fallback token
          // events for the same assistant message must not replace it while
          // that context is settling. A later assistant message advances it.
          const latestAssistant = [...latestMessagesRef.current]
            .reverse()
            .find((message) => message.info.sessionID === currentSession.id && message.info.role === "assistant");
          contextSourceRef.current = {
            kind: "server",
            assistantMessageId: latestAssistant?.info.id ?? null,
            stepSnapshotSignature: null,
          };
          setContextMemory(event.properties.text);
          awaitingCompactionContextRef.current = null;
        }
      }

      if (event.type === "message.updated" && event.properties.sessionID === currentSession?.id) {
        const info = event.properties.info;
        const tokenCount = info.role === "assistant" ? getContextTokenCount(info.tokens) : 0;
        if (tokenCount > 0 && awaitingCompactionContextRef.current !== currentSession.id) {
          const sameServerAssistant =
            contextSourceRef.current?.kind === "server" && contextSourceRef.current.assistantMessageId === info.id;
          if (!sameServerAssistant) {
            contextSourceRef.current = { kind: "assistant" };
            updateContextDisplay(tokenCount);
          }
        }
      }

      if (event.type === "session.next.step.ended" && event.properties.sessionID === currentSession?.id) {
        const tokenCount = getContextTokenCount(event.properties.tokens);
        if (tokenCount > 0 && awaitingCompactionContextRef.current !== currentSession.id) {
          const source = contextSourceRef.current;
          if (source?.kind === "server") {
            const signature = getContextTokenSignature(event.properties.tokens);
            // Hold the first step fallback after server text (and duplicates
            // of it) as part of that update. A different later snapshot is
            // the bounded conversation advance that may replace the text.
            if (source.stepSnapshotSignature === null) {
              source.stepSnapshotSignature = signature;
              return;
            }
            if (source.stepSnapshotSignature === signature) return;
          }
          contextSourceRef.current = { kind: "step" };
          updateContextDisplay(tokenCount);
        }
      }

      if (event.type === "session.next.compaction.ended" && event.properties.sessionID === currentSession?.id) {
        awaitingCompactionContextRef.current = null;
        contextSourceRef.current = null;
        postMessage({ type: "getMessages", sessionId: currentSession.id });
      }

      if (event.type === "session.compacted" && event.properties.sessionID === currentSession?.id) {
        awaitingCompactionContextRef.current = null;
        contextSourceRef.current = null;
        postMessage({ type: "getMessages", sessionId: currentSession.id });
      }
    },
    [
      session.handleSessionEvent,
      msg.handleMessageEvent,
      perm.handlePermissionEvent,
      quest.handleQuestionEvent,
      fileChanges.handleFileChangeEvent,
      sound.handleSoundEvent,
      updateContextDisplay,
      prov.selectedModel,
      prov.providers,
    ],
  );

  const handleEventRef = useRef(handleEvent);
  handleEventRef.current = handleEvent;

  // Extension Host → Webview message listener
  useEffect(() => {
    const handler = (e: MessageEvent<HostToUIMessage>) => {
      const data = e.data;
      switch (data.type) {
        case "sessions":
          session.setSessions(data.sessions);
          break;
        case "messages":
          if (data.sessionId === activeSessionRef.current?.id) {
            msg.setMessages(data.messages);
          }
          break;
        case "activeSession": {
          const previousSessionId = activeSessionRef.current?.id;
          const nextSessionId = data.session?.id;
          const changedNonNullSession =
            previousSessionId !== undefined && nextSessionId !== undefined && previousSessionId !== nextSessionId;
          activeSessionRef.current = data.session;
          if (previousSessionId !== nextSessionId) {
            setQueuedPromptCount(0);
          }
          if (changedNonNullSession) {
            msg.clearSessionState();
            fileChanges.clearDiffs();
            perm.clearPermissions();
            quest.clearQuestions();
            session.clearSessionState();
            setTodos([]);
            setChildSessions([]);
            setContextMemory("");
            contextSourceRef.current = null;
            awaitingCompactionContextRef.current = null;
          }
          session.setActiveSession(data.session);
          if (data.session) {
            postMessage({ type: "getSessionDiff", sessionId: data.session.id });
            postMessage({ type: "getSessionTodos", sessionId: data.session.id });
            postMessage({ type: "getChildSessions", sessionId: data.session.id });
          } else {
            msg.clearSessionState();
            fileChanges.clearDiffs();
            perm.clearPermissions();
            quest.clearQuestions();
            session.clearSessionState();
            setTodos([]);
            setChildSessions([]);
            contextSourceRef.current = null;
            awaitingCompactionContextRef.current = null;
          }
          break;
        }
        case "event":
          handleEventRef.current(data.event);
          break;
        case "providers": {
          prov.setProviders(data.providers);
          prov.setAllProvidersData(data.allProviders);
          prov.setSelectedModel((current) =>
            resolveAvailableModelSelection(
              current,
              data.workspaceModel,
              data.configModel,
              data.default,
              data.providers,
            ),
          );
          break;
        }
        case "attachmentReadFailed":
          setAttachmentFailure({ fileName: data.fileName, reason: data.reason });
          break;
        case "openEditors":
          setOpenEditors(data.files);
          break;
        case "activeEditor":
          setActiveEditorFile(data.file);
          break;
        case "workspaceFiles":
          setWorkspaceFiles(data.files);
          break;
        case "toolConfig":
          setOpenCodePaths(data.paths);
          break;
        case "locale":
          locale.setVscodeLanguage(data.vscodeLanguage);
          break;
        case "init":
          setCapabilities(data.capabilities);
          locale.setVscodeLanguage(data.locale);
          setOpenCodePaths(data.paths);
          break;
        case "modelUpdated": {
          const slashIndex = data.model.indexOf("/");
          if (slashIndex >= 0) {
            prov.setSelectedModel({
              providerID: data.model.slice(0, slashIndex),
              modelID: data.model.slice(slashIndex + 1),
            });
          }
          break;
        }
        case "sessionDiff": {
          if (data.sessionId === activeSessionRef.current?.id) {
            fileChanges.setDiffs(data.diffs);
          }
          break;
        }
        case "sessionTodos": {
          if (data.sessionId === activeSessionRef.current?.id) {
            setTodos(data.todos);
          }
          break;
        }
        case "childSessions": {
          if (data.sessionId === activeSessionRef.current?.id) {
            setChildSessions(data.children);
          }
          break;
        }
        case "queuedPrompts":
          if (data.sessionId === activeSessionRef.current?.id) {
            setQueuedPromptCount(data.count);
          }
          break;
        case "agents": {
          setAgents(data.agents);
          // 初回: まだプライマリエージェントが未選択なら scout を優先し、無ければ最初の primary/all にフォールバックする
          setSelectedPrimaryAgent((prev) => {
            if (prev) return prev;
            const isPrimaryOrAll = (a: AgentInfo) => a.mode === "primary" || a.mode === "all";
            const scout = data.agents.find((a) => isPrimaryOrAll(a) && a.name === "scout");
            if (scout) return scout.name;
            const first = data.agents.find(isPrimaryOrAll);
            return first?.name ?? null;
          });
          break;
        }
        case "skills": {
          setSkills(data.skills);
          break;
        }
        case "bundledResources":
          setBundledResources(data.resources);
          break;
        case "mcpStatus": {
          handleMcpStatus(data.status);
          break;
        }
        case "mcpPrefs": {
          handleMcpPrefs(data);
          break;
        }
        case "chatSandboxStatus":
          setChatSandboxStatus(data.status);
          break;
        case "reasoningRuntime":
        case "reasoningReviewPreference":
          handleReasoningReviewHostMessage(data);
          break;
        case "reasoningReviewProgress":
        case "reasoningReviewResult":
        case "reasoningReviewCancelled":
          if (data.sessionId === activeSessionRef.current?.id) handleReasoningReviewHostMessage(data);
          break;
        case "reasoningAssistProgress":
        case "reasoningAssistSummary":
        case "reasoningAssistCleared": {
          // アシストは送信直後に公開されるため、新しいユーザーメッセージが
          // まだ届いていない場合がある。従って末尾がユーザーメッセージのとき
          // だけそれをアンカーにし、末尾がアシスタント応答ならアンカーを渡さない。
          // アンカーが無い行は最後のユーザーメッセージ直後に表示され、新しい
          // プロンプトが届くとその下へ移動する。
          const currentMessages = messagesRef.current;
          const lastMessage = currentMessages[currentMessages.length - 1];
          const pendingUserMessage = lastMessage?.info.role === "user" ? lastMessage : undefined;
          handleReasoningAssistHostMessage(
            data,
            pendingUserMessage ? { anchorMessageId: pendingUserMessage.info.id } : undefined,
          );
          break;
        }
      }
    };
    window.addEventListener("message", handler);
    postMessage({ type: "ready" });
    postMessage({ type: "getOpenEditors" });
    postMessage({ type: "getAgents" });
    postMessage({ type: "getSkills" });
    return () => window.removeEventListener("message", handler);
  }, [
    locale.setVscodeLanguage,
    msg.setMessages,
    fileChanges.setDiffs,
    fileChanges.clearDiffs,
    prov.setAllProvidersData,
    prov.setProviders,
    prov.setSelectedModel,
    session.setActiveSession,
    session.setSessions,
    handleMcpPrefs,
    handleMcpStatus,
    activeSessionRef,
    msg.clearSessionState,
    perm.clearPermissions,
    quest.clearQuestions,
    session.clearSessionState,
    handleReasoningReviewHostMessage,
    handleReasoningAssistHostMessage,
  ]);

  // Cross-cutting action handlers (span multiple hooks)

  const handleSend = useCallback(
    (text: string, files: FileAttachment[], agent?: string, primaryAgent?: string, guidance?: GuidanceItem) => {
      if (!session.activeSession) return;
      // Build the explicit effort entry only when an effort has been
      // selected by the user. Omitting the property entirely (rather
      // than `effort: undefined`) preserves the default payload
      // semantics: the extension host forwards no `variant` and the
      // opencode server applies its own default behavior. The hook
      // already normalizes `selectedModelEffort` from the model
      // metadata, so we can pass it through directly.
      type SendMessagePayload = Extract<UIToHostMessage, { type: "sendMessage" }>;
      const payload: SendMessagePayload = {
        type: "sendMessage",
        sessionId: session.activeSession.id,
        text,
        model: prov.selectedModel ?? undefined,
        files: files.length > 0 ? files : undefined,
        agent,
        primaryAgent,
        skill: guidance?.type === "skill" ? guidance.name : undefined,
        ...(guidance?.type === "command" ? { bundledCommand: { name: guidance.name, arguments: text } } : {}),
      };
      if (prov.selectedModelEffort) {
        payload.effort = prov.selectedModelEffort;
      }
      postMessage(payload);
    },
    [session.activeSession, prov.selectedModel, prov.selectedModelEffort, selectedPrimaryAgent],
  );

  const handleAbort = useCallback(() => {
    if (!session.activeSession) return;
    postMessage({ type: "abort", sessionId: session.activeSession.id });
  }, [session.activeSession]);

  // ユーザーメッセージを編集して再送信する
  // Use a ref for msg.messages so handleEditAndResend stays stable during
  // streaming — without this, every rAF delta creates a new callback reference,
  // defeating React.memo on MessageItem.
  const messagesRef = useRef(msg.messages);
  messagesRef.current = msg.messages;
  const handleEditAndResend = useCallback(
    (messageId: string, text: string) => {
      if (!session.activeSession) return;
      // messageId は編集対象のユーザーメッセージ。
      // その直前のメッセージまで巻き戻し、編集後のテキストを送信する。
      // Explicit effort travels the same way as a normal send so the
      // edit-and-resend path preserves the same explicit effort
      // behavior. When effort is unset, the property is omitted so
      // the host forwards no `variant` on the wire. The hook already
      // normalizes `selectedModelEffort`, so we can pass it through.
      type EditAndResendPayload = Extract<UIToHostMessage, { type: "editAndResend" }>;
      const buildPayload = (targetMessageId: string): EditAndResendPayload => {
        const payload: EditAndResendPayload = {
          type: "editAndResend",
          sessionId: session.activeSession!.id,
          messageId: targetMessageId,
          text,
          model: prov.selectedModel ?? undefined,
          ...(selectedPrimaryAgent !== null && { primaryAgent: selectedPrimaryAgent }),
        };
        if (prov.selectedModelEffort) {
          payload.effort = prov.selectedModelEffort;
        }
        return payload;
      };
      const currentMessages = messagesRef.current;
      const msgIndex = currentMessages.findIndex((m) => m.info.id === messageId);
      if (msgIndex < 0) return;
      if (msgIndex === 0) {
        // 最初のメッセージの場合: 新規セッションを作成して送信する方がクリーン
        // ただし revert API のフォールバックとして、messageId 自体で revert
        postMessage(buildPayload(messageId));
      } else {
        // 直前のメッセージまで巻き戻して再送信
        const prevMessageId = currentMessages[msgIndex - 1].info.id;
        postMessage(buildPayload(prevMessageId));
      }
    },
    [session.activeSession, prov.selectedModel, prov.selectedModelEffort, selectedPrimaryAgent],
  );

  // チェックポイントまで巻き戻す + ユーザーメッセージのテキストを入力欄に復元
  const handleRevertToCheckpoint = useCallback(
    (assistantMessageId: string, userText: string | null) => {
      if (!session.activeSession) return;
      postMessage({
        type: "revertToMessage",
        sessionId: session.activeSession.id,
        messageId: assistantMessageId,
      });
      // ユーザーメッセージのテキストを入力欄にプリフィルする
      msg.setPrefillText(userText ?? "");
    },
    [session.activeSession, msg],
  );

  const handleOpenDiffEditor = useCallback((filePath: string, before: string, after: string) => {
    postMessage({ type: "openDiffEditor", filePath, before, after });
  }, []);

  const handleOpenFile = useCallback((filePath: string, line?: number) => {
    postMessage({ type: "openFile", filePath, line });
  }, []);

  // チェックポイントからセッションを Fork する
  const handleForkFromCheckpoint = useCallback(
    (messageId: string) => {
      if (!session.activeSession) return;
      postMessage({
        type: "forkSession",
        sessionId: session.activeSession.id,
        messageId,
      });
    },
    [session.activeSession],
  );

  // セッションを共有する
  const handleShareSession = useCallback(() => {
    if (!session.activeSession) return;
    postMessage({ type: "shareSession", sessionId: session.activeSession.id });
  }, [session.activeSession]);

  // セッションの共有を解除する
  const handleUnshareSession = useCallback(() => {
    if (!session.activeSession) return;
    postMessage({ type: "unshareSession", sessionId: session.activeSession.id });
  }, [session.activeSession]);

  // Undo: 最後のアシスタントメッセージまで巻き戻す
  // 巻き戻しで消えるユーザーメッセージのテキストを入力欄に復元する。
  const handleUndo = useCallback(() => {
    if (!session.activeSession) return;
    const messages = msg.messages;
    // 最後のアシスタントメッセージを探す
    const lastAssistantIdx = [...messages].reverse().findIndex((m) => m.info.role === "assistant");
    if (lastAssistantIdx < 0) return;
    const assistantIdx = messages.length - 1 - lastAssistantIdx;
    const lastAssistantMsg = messages[assistantIdx];

    // アシスタントメッセージの直後にあるユーザーメッセージのテキストを取得する
    const nextUserMsg = messages[assistantIdx + 1];
    if (nextUserMsg && nextUserMsg.info.role === "user") {
      const textParts = nextUserMsg.parts.filter((p) => p.type === "text" && !(p as any).synthetic);
      const fallback = textParts.length > 0 ? textParts : nextUserMsg.parts.filter((p) => p.type === "text");
      const text = fallback.map((p) => (p as any).text).join("") || "";
      msg.setPrefillText(text);
    } else {
      // ユーザーメッセージがない場合（アシスタントが最後のメッセージ）は空にしない
      // revert はアシスタントメッセージ自体を消すので、その前のユーザーメッセージのテキストを復元する
      const prevUserMsg = [...messages]
        .slice(0, assistantIdx)
        .reverse()
        .find((m) => m.info.role === "user");
      if (prevUserMsg) {
        const textParts = prevUserMsg.parts.filter((p) => p.type === "text" && !(p as any).synthetic);
        const fallback = textParts.length > 0 ? textParts : prevUserMsg.parts.filter((p) => p.type === "text");
        const text = fallback.map((p) => (p as any).text).join("") || "";
        msg.setPrefillText(text);
      }
    }

    postMessage({
      type: "undoSession",
      sessionId: session.activeSession.id,
      messageId: lastAssistantMsg.info.id,
    });
  }, [session.activeSession, msg.messages, msg.setPrefillText]);

  // Redo: Undo で取り消したメッセージを復元する
  // メッセージが復元されるので入力欄のプリフィルをクリアする。
  const handleRedo = useCallback(() => {
    if (!session.activeSession) return;
    msg.setPrefillText("");
    postMessage({ type: "redoSession", sessionId: session.activeSession.id });
  }, [session.activeSession, msg.setPrefillText]);

  // Undo 可能判定: メッセージが 2 つ以上（ユーザー + アシスタント）あり、ビジーでない
  const canUndo = msg.messages.length >= 2 && !session.sessionBusy;
  // Redo 可能判定: session.revert フィールドが存在する（Undo 済みの状態）
  const canRedo = !!session.activeSession?.revert && !session.sessionBusy;

  // 子セッションにナビゲートする
  const handleNavigateToChild = useCallback(
    (sessionId: string) => {
      session.handleSelectSession(sessionId);
    },
    [session.handleSelectSession],
  );

  // 親セッションに戻る
  const handleNavigateToParent = useCallback(() => {
    if (!session.activeSession?.parentID) return;
    session.handleSelectSession(session.activeSession.parentID);
  }, [session.activeSession, session.handleSelectSession]);

  // 子セッション閲覧中かの判定
  const isChildSession = !!session.activeSession?.parentID;

  const contextValue: AppContextValue = {
    sessions: session.sessions,
    activeSession: session.activeSession,
    sessionBusy: session.sessionBusy,
    showSessionList: session.showSessionList,
    onNewSession: session.handleNewSession,
    onSelectSession: session.handleSelectSession,
    onDeleteSession: session.handleDeleteSession,
    onToggleSessionList: session.toggleSessionList,
    messages: msg.messages,
    latestTodos: todos,
    prefillText: msg.prefillText,
    onPrefillConsumed: msg.consumePrefill,
    providers: prov.providers,
    allProvidersData: prov.allProvidersData,
    selectedModel: prov.selectedModel,
    onModelSelect: prov.handleModelSelect,
    permissions: perm.permissions,
    questions: quest.questions,
    openEditors,
    workspaceFiles,
    fileDiffs: fileChanges.diffs,
    onOpenDiffEditor: handleOpenDiffEditor,
    onOpenFile: handleOpenFile,
    onSend: handleSend,
    isShellMessage: msg.isShellMessage,
    onAbort: handleAbort,
    onEditAndResend: handleEditAndResend,
    onRevertToCheckpoint: handleRevertToCheckpoint,
    onForkFromCheckpoint: handleForkFromCheckpoint,
    openCodePaths,
    onOpenConfigFile: handleOpenConfigFile,
    onOpenTerminal: handleOpenTerminal,
    localeSetting: locale.localeSetting,
    onLocaleSettingChange: locale.handleLocaleSettingChange,
    soundSettings: sound.soundSettings,
    onSoundSettingChange: sound.handleSoundSettingChange,
    childSessions,
    onNavigateToChild: handleNavigateToChild,
    onNavigateToParent: handleNavigateToParent,
    chatSandboxStatus,
    onChatSandboxSettingsChange: handleChatSandboxSettingsChange,
  };

  return (
    <LocaleProvider value={locale.strings}>
      <AppContextProvider value={contextValue}>
        <div className="chat-container">
          <ChatHeader
            activeSession={session.activeSession}
            onNewSession={session.handleNewSession}
            onToggleSessionList={session.toggleSessionList}
            onShareSession={capabilities?.sessionShare && msg.messages.length > 0 ? handleShareSession : undefined}
            onUnshareSession={capabilities?.sessionShare ? handleUnshareSession : undefined}
            onNavigateToParent={isChildSession ? handleNavigateToParent : undefined}
            onUndo={handleUndo}
            onRedo={handleRedo}
            canUndo={canUndo}
            canRedo={canRedo}
            isBusy={session.sessionBusy}
          />
          {attachmentFailure && (
            <div className="attachment-notice" role="alert">
              <span>
                {locale.strings["attachment.cannotRead"](attachmentFailure.fileName, attachmentFailure.reason)}
              </span>
              <button
                type="button"
                aria-label={locale.strings["attachment.dismiss"]}
                onClick={() => setAttachmentFailure(null)}
              >
                {locale.strings["attachment.dismiss"]}
              </button>
            </div>
          )}
          {session.showSessionList && (
            <SessionList
              sessions={session.sessions}
              activeSessionId={session.activeSession?.id ?? null}
              onSelect={session.handleSelectSession}
              onDelete={session.handleDeleteSession}
              onClose={session.toggleSessionList}
            />
          )}
          {session.activeSession ? (
            <>
              <MessagesArea
                messages={msg.messages}
                sessionBusy={session.sessionBusy}
                activeSessionId={session.activeSession.id}
                showAllThinking={showAllThinking}
                questions={quest.questions}
                reasoningAssistRows={assist.rowsForSession(session.activeSession?.id ?? "")}
                reasoningReviewAvailable={reasoningReviewRuntime?.state === "available"}
                reasoningReviews={reasoningReviews}
                onRequestReasoningReview={requestReasoningReview}
                onCancelReasoningReview={cancelReasoningReview}
                onEditAndResend={handleEditAndResend}
                onRevertToCheckpoint={handleRevertToCheckpoint}
                onForkFromCheckpoint={handleForkFromCheckpoint}
              />
              {todos.length > 0 && <TodoHeader todos={todos} />}
              {fileChanges.diffs.length > 0 && (
                <FileChangesHeader diffs={fileChanges.diffs} onOpenDiffEditor={handleOpenDiffEditor} />
              )}
              <PermissionQueue permissions={perm.permissions} />
              {!isChildSession && (
                <InputArea
                  onSend={handleSend}
                  onAbort={handleAbort}
                  isBusy={session.sessionBusy}
                  queuedPromptCount={queuedPromptCount}
                  providers={prov.providers}
                  allProvidersData={prov.allProvidersData}
                  selectedModel={prov.selectedModel}
                  onModelSelect={prov.handleModelSelect}
                  selectedModelEffort={prov.selectedModelEffort}
                  onModelEffortSelect={prov.setSelectedModelEffort}
                  selectedModelVariants={prov.selectedModelVariants}
                  recentModels={prov.recentModels}
                  selectedPrimaryAgent={selectedPrimaryAgent}
                  onPrimaryAgentSelect={setSelectedPrimaryAgent}
                  openEditors={openEditors}
                  activeEditorFile={activeEditorFile}
                  workspaceFiles={workspaceFiles}
                  prefillText={msg.prefillText}
                  onPrefillConsumed={msg.consumePrefill}
                  openCodePaths={openCodePaths}
                  onOpenConfigFile={handleOpenConfigFile}
                  onOpenTerminal={handleOpenTerminal}
                  contextMemoryText={contextMemory}
                  localeSetting={locale.localeSetting}
                  onLocaleSettingChange={locale.handleLocaleSettingChange}
                  showAllThinking={showAllThinking}
                  onShowAllThinkingChange={handleShowAllThinkingChange}
                  soundSettings={sound.soundSettings}
                  onSoundSettingChange={sound.handleSoundSettingChange}
                  agents={agents}
                  skills={skills}
                  bundledResources={bundledResources}
                  mcpServers={capabilities?.mcp ? mcp.servers : null}
                  mcpLocked={capabilities?.mcp ? mcp.locked : undefined}
                  onMcpToggle={capabilities?.mcp ? mcp.toggle : undefined}
                  onMcpRefresh={capabilities?.mcp ? mcp.refresh : undefined}
                  chatSandboxStatus={chatSandboxStatus ?? undefined}
                  onChatSandboxSettingsChange={handleChatSandboxSettingsChange}
                  reasoningReviewRuntime={reasoningReviewRuntime}
                  reasoningReviewPreference={reasoningReviewPreference}
                  onReasoningReviewPreferenceChange={handleReasoningReviewPreferenceChange}
                />
              )}
            </>
          ) : (
            <EmptyState onNewSession={session.handleNewSession} />
          )}
        </div>
      </AppContextProvider>
    </LocaleProvider>
  );
}
