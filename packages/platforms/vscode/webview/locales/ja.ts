import type { LocaleSchema } from "./en";

export const ja: LocaleSchema = {
  // ChatHeader
  "header.sessions": "セッション一覧",
  "header.title.fallback": "OpenCode Scribe",
  "header.newChat": "新しいチャット",

  // EmptyState
  "empty.title": "OpenCode Scribe",
  "empty.description": "新しい会話を始めましょう。",
  "empty.newChat": "新しいチャット",

  // InputArea
  "input.addContext": "コンテキストを追加",
  "input.searchFiles": "ファイルを検索...",
  "input.noFiles": "ファイルが見つかりません",
  "input.remove": "削除",
  "input.placeholder": "OpenCode に質問... (# でファイルを添付)",
  "input.addFile": (name: string) => `${name} を追加`,
  "input.openTerminal": "TUI に引き継ぐ",
  "input.contextMemory": "コンテキストメモリ",
  "input.shellMode": "シェルモード",
  "input.placeholder.shell": "シェルコマンドを入力...",
  "input.settings": "設定",
  "input.reasoningReviewOn": "推論レビュー：オン",
  "input.reasoningReviewOff": "推論レビュー：オフ",
  "input.reasoningReviewBlocked": "ワークスペース設定により推論レビューは無効です",
  "input.stop": "停止",
  "input.send": "送信",
  "input.queued": (count: number) => `キュー: ${count}`,
  "input.queuedAriaLabel": (count: number) => `${count} 件のプロンプトをキューに追加済み`,

  // MessageItem
  "message.fileFallback": "ファイル",
  "message.clickToEdit": "クリックして編集",
  "message.cancel": "キャンセル",
  "message.send": "送信",
  "message.thought": "思考",
  "message.thinking": "思考中…",
  "message.toggleThought": "思考の詳細を切り替え",
  "message.copyMarkdown": "マークダウンをコピー",
  "message.moreActions": "その他のアクション",

  "attachment.cannotRead": (fileName, reason) => {
    const details = {
      "cannot-read": "文書を読み取れませんでした",
      "no-text": "抽出可能なテキストがありません",
      "too-large": "ファイルが 20 MiB の上限を超えています",
      "too-long": "抽出テキストが 500,000 文字の上限を超えています",
      timeout: "テキスト抽出がタイムアウトしました",
    };
    return `添付ファイル「${fileName}」を読み取れませんでした：${details[reason]}。`;
  },
  "attachment.dismiss": "閉じる",

  // MessagesArea
  "checkpoint.revertTitle": "ここまで巻き戻す",
  "checkpoint.retryFromHere": "ここからやり直す",
  "checkpoint.forkFromHere": "ここから分岐",
  "scrollToBottom.ariaLabel": "一番下までスクロール",

  // Undo/Redo
  "header.undo": "元に戻す",
  "header.redo": "やり直し",

  // PermissionView
  "permission.title": "パーミッション",
  "permission.allow": "許可",
  "permission.once": "一度だけ",
  "permission.deny": "拒否",

  // QuestionView
  "question.submit": "送信",
  "question.reject": "拒否",
  "question.customPlaceholder": "カスタム回答を入力...",

  // SessionList
  "session.noSessions": "セッションなし",
  "session.untitled": "無題",
  "session.delete": "削除",
  "session.select": "セッションを選択",

  // Time (relative)
  "time.now": "今",
  "time.minutes": (n: number) => `${n}分`,
  "time.hours": (n: number) => `${n}時間`,
  "time.days": (n: number) => `${n}日`,

  // ToolPartView - category labels
  "tool.read": "読み取り",
  "tool.edit": "編集",
  "tool.create": "作成",
  "tool.run": "実行",
  "tool.search": "検索",
  "tool.tool": "ツール",
  "tool.toggleDetails": "詳細を切り替え",
  "tool.outputUnavailable": "[ツールの出力を表示できません]",
  "tool.completed": (done: number, total: number) => `${done}/${total} 完了`,
  "tool.moreLines": (n: number) => `… 他 ${n} 行`,
  "tool.addLines": (n: number) => `+${n} 行`,
  "tool.todos": (done: number, total: number) => `${done}/${total} ToDo`,

  // ModelSelector
  "model.selectModel": "モデルを選択",
  "model.notConnected": "未接続",
  "model.connectedOnly": "接続済みのみ",
  "model.showAll": "すべてのプロバイダーを表示",
  "model.hideDisconnected": "未接続のプロバイダーを非表示",
  "model.searchPlaceholder": "モデルを検索...",
  "model.noSearchResults": "一致するモデルがありません",
  "model.recent": "最近",
  "model.effort.default": "デフォルト",
  "model.effort.select": "努力レベルを選択",

  // AgentSelector
  "agent.selectAgent": "エージェントを選択",
  "agent.agents": "エージェント",

  // TodoHeader
  "todo.label": "ToDo",
  "todo.toggleList": "ToDoリストを切り替え",

  // ShellResultView
  "shell.title": "シェル",

  "config.yes": "はい",
  "config.no": "いいえ",
  "config.required": "必須",
  "config.notRequired": "不要",
  "config.mcp": "MCP",
  "config.mcpEmpty": "MCPサーバーが設定されていません。プロジェクト設定またはグローバル設定から設定してください。",
  "config.mcpTrust":
    "ユーザーがインストールしたMCPツールはScoutの編集/シェル拒否によってサンドボックス化されていません。",
  "config.mcpLocked": "システムまたは管理ポリシーによりブロックされています。",

  // ToolConfigPanel
  "config.title": "設定",
  "config.projectConfig": "プロジェクト設定",
  "config.globalConfig": "グローバル設定",

  "config.close": "閉じる",
  "config.sandbox": "サンドボックス",
  "config.sandboxChatTools": "チャットツールをサンドボックス化",
  "config.sandboxInherited": "VS Code から継承",
  "config.sandboxWorkspaceOverride": (mode: string) => `ワークスペースの上書き: ${mode}`,
  "config.sandboxReset": "VS Code の設定を使用",
  "config.sandboxNetwork": "ネットワークアクセスを許可",
  "config.sandboxNetworkEnabledDescription":
    "ファイルシステムの制限を維持したまま、外部ネットワークアクセスを有効にします。",
  "config.sandboxLocalOnlyDescription":
    "ローカルのみ: ファイルシステムの制限を維持し、ループバック以外のネットワークアクセスを拒否します。",
  "config.sandboxUnsupported": "このプラットフォームではチャットのサンドボックス化はサポートされていません。",
  "config.sandboxManaged": "チャットのサンドボックス設定は管理されているため変更できません。",
  "config.sandboxApplying": "サンドボックス設定を適用中…",
  "config.sandboxError": (error: string) => `サンドボックスエラー: ${error}`,

  // Reasoning review (availability-gated)
  "config.reasoningReview": "推論レビュー",
  "config.reasoningReviewEnable": "推論レビューを有効にする",
  "config.reasoningReviewWorkspaceOptOut": "このワークスペースでは使用しない",
  "config.reasoningReviewDescription":
    "推論レビューのランタイムが利用可能なとき、このホストで応答をレビューします。ワークスペースのオプトアウトは、このワークスペースのグローバル設定より優先されます。",
  "config.reasoningReviewEffective": (enabled: boolean) =>
    enabled ? "このワークスペースで有効" : "このワークスペースでは無効",
  "reasoningReview.action": "議論をレビュー",
  "reasoningReview.cancel": "レビューをキャンセル",
  "reasoningReview.cancelling": "レビューをキャンセル中…",
  "reasoningReview.inProgress": "レビュー中",
  "reasoningReview.cancelled": "レビューをキャンセルしました。",
  "reasoningReview.resultLabel": "議論のレビュー",
  "reasoningReview.boundaryLabel": "レビューの限界",
  "reasoningReview.statusLabel": "状態",
  "reasoningReview.evidenceLabel": "証拠",
  "reasoningReview.assumptionsLabel": "前提",
  "reasoningReview.challengesLabel": "未解決の異議",
  "reasoningReview.status.notReviewed": "未レビュー",
  "reasoningReview.status.reviewing": "レビュー中",
  "reasoningReview.status.structurallyChecked": "構造を確認済み",
  "reasoningReview.status.conditional": "条件付き",
  "reasoningReview.status.unresolved": "未解決",
  "reasoningReview.status.refuted": "反証済み",
  "reasoningReview.status.blocked": "ブロック済み",
  "reasoningReview.status.auditFailed": "レビューに失敗",
  "reasoningReview.status.unavailable": "利用不可",
  "reasoningReview.evidence.notAssessed": "未評価",
  "reasoningReview.evidence.notRequired": "不要",
  "reasoningReview.evidence.sourceRecorded": "情報源を記録済み",
  "reasoningReview.evidence.unverified": "未検証",
  "reasoningReview.evidence.humanVerified": "人が確認済み",
  "reasoningReview.evidence.conflicted": "矛盾あり",
  "reasoningReview.severity.critical": "重大",
  "reasoningReview.severity.major": "大",
  "reasoningReview.severity.minor": "小",
  "reasoningReview.severity.note": "注記",
  "reasoningReview.stage.claimProjection": "AF主張の投影",
  "reasoningReview.stage.adversarialReview": "prover/verifierレビュー",

  // Reasoning assist lifecycle
  "reasoningAssist.title": "推論アシスト",
  "reasoningAssist.stage.assessing": "プロンプトを評価中",
  "reasoningAssist.stage.mapping": "議論を整理中",
  "reasoningAssist.stage.recording": "構造を記録中",
  "reasoningAssist.stage.critiquing": "反論を確認中",
  "reasoningAssist.stage.preparing": "回答を準備中",
  "reasoningAssist.stage.applied": "アシストを適用済み",
  "reasoningAssist.toggleDetails": "推論アシストの詳細を展開または折りたたむ",
  "reasoningAssist.candidateConclusion": "候補となる結論",
  "reasoningAssist.assumptions": "前提",
  "reasoningAssist.evidenceBoundary": "証拠の範囲",
  "reasoningAssist.afRecordedStructure": "AFに記録された構造",
  "reasoningAssist.afNotAvailable": "AFの構造は利用できません",

  // Language setting
  "config.language": "言語",
  "config.langAuto": "自動 (VS Code)",
  "config.langEn": "English",
  "config.langJa": "日本語",
  "config.langZhCn": "简体中文",
  "config.langKo": "한국어",
  "config.langZhTw": "繁體中文",
  "config.langEs": "Español",
  "config.langPtBr": "Português (Brasil)",
  "config.langRu": "Русский",

  "config.thinking": "思考",
  "config.showAllThinking": "すべての思考を表示",

  // Sound notification
  "config.sound": "サウンド通知",
  "config.soundResponseComplete": "応答完了",
  "config.soundPermissionRequest": "パーミッション要求",
  "config.soundQuestionAsked": "質問",
  "config.soundError": "エラー",
  "config.soundVolume": "音量",

  // FileChangesHeader
  "fileChanges.title": "ファイル変更",
  "fileChanges.noChanges": "ファイル変更なし",
  "fileChanges.openDiff": "差分エディタで開く",
  "fileChanges.toggle": "ファイル変更",
  "fileChanges.binaryUnavailable": "バイナリファイルのため内容を表示できません。",
  "fileChanges.contentUnavailable": "この変更の内容は利用できません。",

  // Share
  "share.share": "セッションを共有",
  "share.unshare": "共有を解除",
  "share.copied": "共有 URL をクリップボードにコピーしました",

  // ChildSession
  "childSession.agent": "エージェント",
  "childSession.backToParent": "親セッションに戻る",

  // Context menu sections
  "input.section.files": "ファイル",
  "input.section.agents": "サブエージェント",
  "input.section.skills": "スキル",
  "input.section.shell": "シェルモード",

  // AgentMention
  "input.noAgents": "利用可能なサブエージェントがありません",
  "input.noSkills": "利用可能なスキルがありません",
  "input.type.skill": "スキル",
  "input.type.command": "コマンド",
};
