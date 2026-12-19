import type { AttachmentReadFailureReason } from "@opencode-chat/core";

export const en = {
  // ChatHeader
  "header.sessions": "Sessions",
  "header.title.fallback": "OpenCode Scribe",
  "header.newChat": "New chat",

  // EmptyState
  "empty.title": "OpenCode Scribe",
  "empty.description": "Start a new conversation to get started.",
  "empty.newChat": "New Chat",

  // InputArea
  "input.addContext": "Add context",
  "input.searchFiles": "Search files...",
  "input.noFiles": "No files found",
  "input.remove": "Remove",
  "input.placeholder": "Ask OpenCode... (type # to attach files)",
  "input.addFile": (name: string) => `Add ${name}`,
  "input.openTerminal": "Hand off to TUI",
  "input.contextMemory": "Contextual memory",
  "input.shellMode": "Shell mode",
  "input.placeholder.shell": "Enter shell command...",
  "input.settings": "Settings",
  "input.reasoningReviewOn": "Reasoning review: on",
  "input.reasoningReviewOff": "Reasoning review: off",
  "input.reasoningReviewBlocked": "Reasoning review is blocked by workspace settings",
  "input.stop": "Stop",
  "input.send": "Send",
  "input.queued": (count: number) => `Queued: ${count}`,
  "input.queuedAriaLabel": (count: number) => `${count} prompt${count === 1 ? "" : "s"} queued`,

  // MessageItem
  "message.fileFallback": "file",
  "message.clickToEdit": "Click to edit",
  "message.cancel": "Cancel",
  "message.send": "Send",
  "message.thought": "Thought",
  "message.thinking": "Thinking…",
  "message.toggleThought": "Toggle thought details",
  "message.copyMarkdown": "Copy Markdown",
  "message.moreActions": "More actions",

  // Attachments
  "attachment.cannotRead": (fileName: string, reason: AttachmentReadFailureReason) => {
    const details: Record<AttachmentReadFailureReason, string> = {
      "cannot-read": "the document could not be read",
      "no-text": "no extractable text was found",
      "too-large": "the file exceeds the 20 MiB limit",
      "too-long": "extracted text exceeds the 500,000-character limit",
      timeout: "text extraction timed out",
    };
    return `Could not read attachment "${fileName}": ${details[reason]}.`;
  },
  "attachment.dismiss": "Dismiss",

  // MessagesArea
  "checkpoint.revertTitle": "Revert to this point",
  "checkpoint.retryFromHere": "Retry from here",
  "checkpoint.forkFromHere": "Fork from here",
  "scrollToBottom.ariaLabel": "Scroll to bottom",

  // Undo/Redo
  "header.undo": "Undo",
  "header.redo": "Redo",

  // PermissionView
  "permission.title": "Permissions",
  "permission.allow": "Allow",
  "permission.once": "Once",
  "permission.deny": "Deny",

  // QuestionView
  "question.submit": "Submit",
  "question.reject": "Reject",
  "question.customPlaceholder": "Type a custom answer...",

  // SessionList
  "session.noSessions": "No sessions",
  "session.untitled": "Untitled",
  "session.delete": "Delete",
  "session.select": "Select session",

  // Time (relative)
  "time.now": "now",
  "time.minutes": (n: number) => `${n}m`,
  "time.hours": (n: number) => `${n}h`,
  "time.days": (n: number) => `${n}d`,

  // ToolPartView - category labels
  "tool.read": "Read",
  "tool.edit": "Edit",
  "tool.create": "Create",
  "tool.run": "Run",
  "tool.search": "Search",
  "tool.tool": "Tool",
  "tool.toggleDetails": "Toggle details",
  "tool.outputUnavailable": "[Tool output could not be displayed]",
  "tool.completed": (done: number, total: number) => `${done}/${total} completed`,
  "tool.moreLines": (n: number) => `… +${n} more lines`,
  "tool.addLines": (n: number) => `+${n} lines`,
  "tool.todos": (done: number, total: number) => `${done}/${total} todos`,

  // ModelSelector
  "model.selectModel": "Select model",
  "model.notConnected": "Not connected",
  "model.connectedOnly": "Connected only",
  "model.showAll": "Show all providers",
  "model.hideDisconnected": "Hide disconnected providers",
  "model.searchPlaceholder": "Search models...",
  "model.noSearchResults": "No matching models",
  "model.recent": "Recent",
  "model.effort.default": "Default",
  "model.effort.select": "Select effort",

  // AgentSelector
  "agent.selectAgent": "Select agent",
  "agent.agents": "Agents",

  // TodoHeader
  "todo.label": "To Do",
  "todo.toggleList": "Toggle to-do list",

  // ShellResultView
  "shell.title": "Shell",

  // ToolConfigPanel
  "config.title": "Settings",
  "config.projectConfig": "Project Config",
  "config.globalConfig": "Global Config",

  "config.close": "Close",
  "config.sandbox": "Sandbox",
  "config.sandboxChatTools": "Sandbox Chat tools",
  "config.sandboxInherited": "Inherited from VS Code",
  "config.sandboxWorkspaceOverride": (mode: string) => `Workspace override: ${mode}`,
  "config.sandboxReset": "Use VS Code setting",
  "config.sandboxNetwork": "Allow network access",
  "config.sandboxNetworkEnabledDescription":
    "Compatibility mode: filesystem restrictions remain active, but network access is unrestricted for the companion and inherited MCPs. This is not strict outbound-only or credential-confidential protection; the Chat API remains bound to 127.0.0.1.",
  "config.sandboxLocalOnlyDescription":
    "Local-only operation: filesystem restrictions remain active and non-loopback network access is denied.",
  "config.sandboxUnsupported": "Chat sandboxing is not supported on this platform.",
  "config.sandboxManaged": "Chat sandbox settings are managed and cannot be changed.",
  "config.sandboxApplying": "Applying sandbox settings…",
  "config.sandboxError": (error: string) => `Sandbox error: ${error}`,

  // Reasoning review (availability-gated)
  "config.reasoningReview": "Reasoning review",
  "config.reasoningReviewEnable": "Enable reasoning review",
  "config.reasoningReviewWorkspaceOptOut": "Opt out in this workspace",
  "config.reasoningReviewDescription":
    "Reviews responses on this host when the reasoning-review runtime is available. The workspace opt-out overrides the global preference for this workspace.",
  "config.reasoningReviewEffective": (enabled: boolean) =>
    enabled ? "Active in this workspace" : "Inactive in this workspace",
  "reasoningReview.action": "Review argument",
  "reasoningReview.cancel": "Cancel review",
  "reasoningReview.cancelling": "Cancelling review…",
  "reasoningReview.inProgress": "Review in progress",
  "reasoningReview.cancelled": "Review cancelled.",
  "reasoningReview.resultLabel": "Argument review",
  "reasoningReview.boundaryLabel": "Review limits",
  "reasoningReview.statusLabel": "Status",
  "reasoningReview.evidenceLabel": "Evidence",
  "reasoningReview.assumptionsLabel": "Assumptions",
  "reasoningReview.challengesLabel": "Open challenges",
  "reasoningReview.status.notReviewed": "Not reviewed",
  "reasoningReview.status.reviewing": "Reviewing",
  "reasoningReview.status.structurallyChecked": "Structurally checked",
  "reasoningReview.status.conditional": "Conditional",
  "reasoningReview.status.unresolved": "Unresolved",
  "reasoningReview.status.refuted": "Refuted",
  "reasoningReview.status.blocked": "Blocked",
  "reasoningReview.status.auditFailed": "Audit failed",
  "reasoningReview.status.unavailable": "Unavailable",
  "reasoningReview.evidence.notAssessed": "Not assessed",
  "reasoningReview.evidence.notRequired": "Not required",
  "reasoningReview.evidence.sourceRecorded": "Source recorded",
  "reasoningReview.evidence.unverified": "Unverified",
  "reasoningReview.evidence.humanVerified": "Human verified",
  "reasoningReview.evidence.conflicted": "Conflicted",
  "reasoningReview.severity.critical": "Critical",
  "reasoningReview.severity.major": "Major",
  "reasoningReview.severity.minor": "Minor",
  "reasoningReview.severity.note": "Note",
  "reasoningReview.stage.claimProjection": "AF claim projection",
  "reasoningReview.stage.adversarialReview": "Prover/verifier review",

  // Reasoning assist lifecycle
  "reasoningAssist.title": "Reasoning assist",
  "reasoningAssist.stage.assessing": "Assessing prompt",
  "reasoningAssist.stage.mapping": "Mapping argument",
  "reasoningAssist.stage.recording": "Recording structure",
  "reasoningAssist.stage.critiquing": "Reviewing objections",
  "reasoningAssist.stage.preparing": "Preparing answer",
  "reasoningAssist.stage.applied": "Assist applied",
  "reasoningAssist.toggleDetails": "Expand or collapse reasoning assist",
  "reasoningAssist.candidateConclusion": "Candidate conclusion",
  "reasoningAssist.assumptions": "Assumptions",
  "reasoningAssist.evidenceBoundary": "Evidence boundary",
  "reasoningAssist.afRecordedStructure": "AF recorded structure",
  "reasoningAssist.afNotAvailable": "AF structure not available",

  // Language setting
  "config.language": "Language",
  "config.langAuto": "Auto (VS Code)",
  "config.langEn": "English",
  "config.langJa": "日本語",
  "config.langZhCn": "简体中文",
  "config.langKo": "한국어",
  "config.langZhTw": "繁體中文",
  "config.langEs": "Español",
  "config.langPtBr": "Português (Brasil)",
  "config.langRu": "Русский",

  "config.thinking": "Thinking",
  "config.showAllThinking": "Show all thinking",

  "config.yes": "Yes",
  "config.no": "No",
  "config.required": "Required",
  "config.notRequired": "Not required",
  "config.mcp": "MCP",
  "config.mcpEmpty": "No MCP servers configured. Configure via Project or Global Config.",
  "config.mcpTrust": "User-installed MCP tools are not sandboxed by Scout edit/bash denials.",
  "config.mcpLocked": "Blocked by system or managed policy.",

  // Sound notification
  "config.sound": "Sound Notification",
  "config.soundResponseComplete": "Response complete",
  "config.soundPermissionRequest": "Permission request",
  "config.soundQuestionAsked": "Question asked",
  "config.soundError": "Error",
  "config.soundVolume": "Volume",

  // FileChangesHeader
  "fileChanges.title": "File Changes",
  "fileChanges.noChanges": "No file changes",
  "fileChanges.openDiff": "Open in diff editor",
  "fileChanges.toggle": "File changes",
  "fileChanges.binaryUnavailable": "Binary file: content cannot be shown.",
  "fileChanges.contentUnavailable": "Content is unavailable for this change.",

  // Share
  "share.share": "Share session",
  "share.unshare": "Unshare session",
  "share.copied": "Share URL copied to clipboard",

  // ChildSession
  "childSession.agent": "Agent",
  "childSession.backToParent": "Back to parent session",

  // Context menu sections
  "input.section.files": "Files",
  "input.section.agents": "Sub-agents",
  "input.section.skills": "Skills",
  "input.section.shell": "Shell Mode",

  // AgentMention
  "input.noAgents": "No sub-agents available",
  "input.noSkills": "No skills available",
  "input.type.skill": "Skill",
  "input.type.command": "Command",
} as const;

export type LocaleSchema = {
  [K in keyof typeof en]: (typeof en)[K] extends (...args: infer Args) => string ? (...args: Args) => string : string;
};

export type LocaleKeys = keyof typeof en;
