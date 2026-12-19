import type { LocaleSchema } from "./en";

export const zhTw: LocaleSchema = {
  // ChatHeader
  "header.sessions": "工作階段列表",
  "header.title.fallback": "OpenCode Scribe",
  "header.newChat": "新建聊天",

  // EmptyState
  "empty.title": "OpenCode Scribe",
  "empty.description": "開始新的對話吧。",
  "empty.newChat": "新建聊天",

  // InputArea
  "input.addContext": "新增上下文",
  "input.searchFiles": "搜尋檔案...",
  "input.noFiles": "找不到檔案",
  "input.remove": "移除",
  "input.placeholder": "向 OpenCode 提問...（輸入 # 附加檔案）",
  "input.addFile": (name: string) => `新增 ${name}`,
  "input.openTerminal": "移交到 TUI",
  "input.contextMemory": "上下文記憶體",
  "input.shellMode": "Shell 模式",
  "input.placeholder.shell": "輸入 Shell 命令...",
  "input.settings": "設定",
  "input.reasoningReviewOn": "推理審查：開啟",
  "input.reasoningReviewOff": "推理審查：關閉",
  "input.reasoningReviewBlocked": "工作區設定已封鎖推理審查",
  "input.stop": "停止",
  "input.send": "傳送",
  "input.queued": (count: number) => `排隊中：${count}`,
  "input.queuedAriaLabel": (count: number) => `有 ${count} 則提示正在排隊`,

  // MessageItem
  "message.fileFallback": "檔案",
  "message.clickToEdit": "點擊編輯",
  "message.cancel": "取消",
  "message.send": "傳送",
  "message.thought": "思考",
  "message.thinking": "思考中…",
  "message.toggleThought": "切換思考詳情",
  "message.copyMarkdown": "複製 Markdown",
  "message.moreActions": "More actions",

  "attachment.cannotRead": (fileName, reason) => {
    const details = {
      "cannot-read": "無法讀取文件",
      "no-text": "找不到可擷取的文字",
      "too-large": "檔案超過 20 MiB 限制",
      "too-long": "擷取的文字超過 500,000 字元限制",
      timeout: "文字擷取逾時",
    };
    return `無法讀取附件「${fileName}」：${details[reason]}。`;
  },
  "attachment.dismiss": "關閉",

  // MessagesArea
  "checkpoint.revertTitle": "回退到此處",
  "checkpoint.retryFromHere": "從此處重試",
  "checkpoint.forkFromHere": "從此處分支",
  "scrollToBottom.ariaLabel": "捲動到底部",

  // Undo/Redo
  "header.undo": "復原",
  "header.redo": "重做",

  // PermissionView
  "permission.title": "權限",
  "permission.allow": "允許",
  "permission.once": "僅一次",
  "permission.deny": "拒絕",

  // QuestionView
  "question.submit": "提交",
  "question.reject": "拒絕",
  "question.customPlaceholder": "輸入自訂回答...",

  // SessionList
  "session.noSessions": "沒有工作階段",
  "session.untitled": "無標題",
  "session.delete": "刪除",
  "session.select": "選擇工作階段",

  // Time (relative)
  "time.now": "剛剛",
  "time.minutes": (n: number) => `${n}分鐘`,
  "time.hours": (n: number) => `${n}小時`,
  "time.days": (n: number) => `${n}天`,

  // ToolPartView - category labels
  "tool.read": "讀取",
  "tool.edit": "編輯",
  "tool.create": "建立",
  "tool.run": "執行",
  "tool.search": "搜尋",
  "tool.tool": "工具",
  "tool.toggleDetails": "切換詳情",
  "tool.outputUnavailable": "[無法顯示工具輸出]",
  "tool.completed": (done: number, total: number) => `${done}/${total} 已完成`,
  "tool.moreLines": (n: number) => `… 還有 ${n} 行`,
  "tool.addLines": (n: number) => `+${n} 行`,
  "tool.todos": (done: number, total: number) => `${done}/${total} 待辦`,

  // ModelSelector
  "model.selectModel": "選擇模型",
  "model.notConnected": "未連線",
  "model.connectedOnly": "僅已連線",
  "model.showAll": "顯示所有提供者",
  "model.hideDisconnected": "隱藏未連線的提供者",
  "model.searchPlaceholder": "搜尋模型...",
  "model.noSearchResults": "找不到相符的模型",
  "model.recent": "最近使用",
  "model.effort.default": "預設",
  "model.effort.select": "選擇努力級別",

  // AgentSelector
  "agent.selectAgent": "選擇代理",
  "agent.agents": "代理",

  // TodoHeader
  "todo.label": "待辦",
  "todo.toggleList": "切換待辦列表",

  // ShellResultView
  "shell.title": "Shell",

  "config.yes": "是",
  "config.no": "否",
  "config.required": "需要",
  "config.notRequired": "不需要",
  "config.mcp": "MCP",
  "config.mcpEmpty": "未設定 MCP 伺服器。請透過專案設定或全域設定進行設定。",
  "config.mcpTrust": "使用者安裝的 MCP 工具未被 Scout 的編輯/Shell 拒絕功能沙箱化。",
  "config.mcpLocked": "已被系統或受管理原則封鎖。",

  // ToolConfigPanel
  "config.title": "設定",
  "config.projectConfig": "專案設定",
  "config.globalConfig": "全域設定",

  "config.close": "關閉",
  "config.sandbox": "沙箱",
  "config.sandboxChatTools": "將聊天工具置於沙箱中",
  "config.sandboxInherited": "繼承自 VS Code",
  "config.sandboxWorkspaceOverride": (mode: string) => `工作區覆寫：${mode}`,
  "config.sandboxReset": "使用 VS Code 設定",
  "config.sandboxNetwork": "允許網路存取",
  "config.sandboxNetworkEnabledDescription": "檔案系統限制仍然有效，同時允許輸出網路存取。",
  "config.sandboxLocalOnlyDescription": "僅限本機操作：檔案系統限制仍然有效，並拒絕非迴路網路存取。",
  "config.sandboxUnsupported": "此平台不支援聊天沙箱。",
  "config.sandboxManaged": "聊天沙箱設定由管理員管理，無法變更。",
  "config.sandboxApplying": "正在套用沙箱設定…",
  "config.sandboxError": (error: string) => `沙箱錯誤：${error}`,

  // Reasoning review (availability-gated)
  "config.reasoningReview": "推理審查",
  "config.reasoningReviewEnable": "啟用推理審查",
  "config.reasoningReviewWorkspaceOptOut": "在此工作區中選擇退出",
  "config.reasoningReviewDescription":
    "當推理審查執行階段可用時，會在此主機上審查回應。工作區退出設定會覆寫此工作區的全域偏好。",
  "config.reasoningReviewEffective": (enabled: boolean) => (enabled ? "在此工作區中已啟用" : "在此工作區中未啟用"),
  "reasoningReview.action": "審查論證",
  "reasoningReview.cancel": "取消審查",
  "reasoningReview.cancelling": "正在取消審查…",
  "reasoningReview.inProgress": "正在審查",
  "reasoningReview.cancelled": "審查已取消。",
  "reasoningReview.resultLabel": "論證審查",
  "reasoningReview.boundaryLabel": "審查限制",
  "reasoningReview.statusLabel": "狀態",
  "reasoningReview.evidenceLabel": "證據",
  "reasoningReview.assumptionsLabel": "假設",
  "reasoningReview.challengesLabel": "未解決的質疑",
  "reasoningReview.status.notReviewed": "未審查",
  "reasoningReview.status.reviewing": "審查中",
  "reasoningReview.status.structurallyChecked": "結構已檢查",
  "reasoningReview.status.conditional": "有條件",
  "reasoningReview.status.unresolved": "未解決",
  "reasoningReview.status.refuted": "已反駁",
  "reasoningReview.status.blocked": "已阻擋",
  "reasoningReview.status.auditFailed": "審查失敗",
  "reasoningReview.status.unavailable": "無法使用",
  "reasoningReview.evidence.notAssessed": "未評估",
  "reasoningReview.evidence.notRequired": "不需要",
  "reasoningReview.evidence.sourceRecorded": "已記錄來源",
  "reasoningReview.evidence.unverified": "未驗證",
  "reasoningReview.evidence.humanVerified": "已由人工驗證",
  "reasoningReview.evidence.conflicted": "存在衝突",
  "reasoningReview.severity.critical": "嚴重",
  "reasoningReview.severity.major": "主要",
  "reasoningReview.severity.minor": "次要",
  "reasoningReview.severity.note": "提示",
  "reasoningReview.stage.claimProjection": "AF 主張投影",
  "reasoningReview.stage.adversarialReview": "prover/verifier 審查",

  // Reasoning assist lifecycle
  "reasoningAssist.title": "推理輔助",
  "reasoningAssist.stage.assessing": "正在評估提示",
  "reasoningAssist.stage.mapping": "正在整理論證",
  "reasoningAssist.stage.recording": "正在記錄結構",
  "reasoningAssist.stage.critiquing": "正在檢視反對意見",
  "reasoningAssist.stage.preparing": "正在準備回應",
  "reasoningAssist.stage.applied": "已套用輔助",
  "reasoningAssist.toggleDetails": "展開或摺疊推理輔助",
  "reasoningAssist.candidateConclusion": "候選結論",
  "reasoningAssist.assumptions": "假設",
  "reasoningAssist.evidenceBoundary": "證據範圍",
  "reasoningAssist.afRecordedStructure": "AF 已記錄的結構",
  "reasoningAssist.afNotAvailable": "AF 結構無法使用",

  // Language setting
  "config.language": "語言",
  "config.langAuto": "自動（VS Code）",
  "config.langEn": "English",
  "config.langJa": "日本語",
  "config.langZhCn": "简体中文",
  "config.langKo": "한국어",
  "config.langZhTw": "繁體中文",
  "config.langEs": "Español",
  "config.langPtBr": "Português (Brasil)",
  "config.langRu": "Русский",

  "config.thinking": "思考",
  "config.showAllThinking": "顯示所有思考",

  // Sound notification
  "config.sound": "聲音通知",
  "config.soundResponseComplete": "回應完成",
  "config.soundPermissionRequest": "權限請求",
  "config.soundQuestionAsked": "提問",
  "config.soundError": "錯誤",
  "config.soundVolume": "音量",

  // FileChangesHeader
  "fileChanges.title": "檔案變更",
  "fileChanges.noChanges": "沒有檔案變更",
  "fileChanges.openDiff": "在差異編輯器中開啟",
  "fileChanges.toggle": "檔案變更",
  "fileChanges.binaryUnavailable": "二進位檔案：無法顯示內容。",
  "fileChanges.contentUnavailable": "此變更的內容無法使用。",

  // Share
  "share.share": "分享工作階段",
  "share.unshare": "取消分享",
  "share.copied": "分享連結已複製到剪貼簿",

  // ChildSession
  "childSession.agent": "智慧代理",
  "childSession.backToParent": "返回上層工作階段",

  // Context menu sections
  "input.section.files": "檔案",
  "input.section.agents": "子代理",
  "input.section.skills": "技能",
  "input.section.shell": "Shell 模式",

  // AgentMention
  "input.noAgents": "沒有可用的子代理",
  "input.noSkills": "沒有可用的技能",
  "input.type.skill": "技能",
  "input.type.command": "命令",
};
