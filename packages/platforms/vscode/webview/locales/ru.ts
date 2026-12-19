import type { LocaleSchema } from "./en";

export const ru: LocaleSchema = {
  // ChatHeader
  "header.sessions": "Сессии",
  "header.title.fallback": "OpenCode Scribe",
  "header.newChat": "Новый чат",

  // EmptyState
  "empty.title": "OpenCode Scribe",
  "empty.description": "Начните новый разговор.",
  "empty.newChat": "Новый чат",

  // InputArea
  "input.addContext": "Добавить контекст",
  "input.searchFiles": "Поиск файлов...",
  "input.noFiles": "Файлы не найдены",
  "input.remove": "Удалить",
  "input.placeholder": "Спросите OpenCode... (введите # для прикрепления файлов)",
  "input.addFile": (name: string) => `Добавить ${name}`,
  "input.openTerminal": "Передать в TUI",
  "input.contextMemory": "Контекстная память",
  "input.shellMode": "Режим Shell",
  "input.placeholder.shell": "Введите команду оболочки...",
  "input.settings": "Настройки",
  "input.reasoningReviewOn": "Проверка рассуждений: включена",
  "input.reasoningReviewOff": "Проверка рассуждений: выключена",
  "input.reasoningReviewBlocked": "Проверка рассуждений заблокирована настройками рабочей области",
  "input.stop": "Остановить",
  "input.send": "Отправить",
  "input.queued": (count: number) => `В очереди: ${count}`,
  "input.queuedAriaLabel": (count: number) => `В очереди ${count} ${count === 1 ? "запрос" : "запросов"}`,

  // MessageItem
  "message.fileFallback": "файл",
  "message.clickToEdit": "Нажмите для редактирования",
  "message.cancel": "Отмена",
  "message.send": "Отправить",
  "message.thought": "Мысль",
  "message.thinking": "Думаю…",
  "message.toggleThought": "Переключить детали мысли",
  "message.copyMarkdown": "Копировать Markdown",
  "message.moreActions": "More actions",

  "attachment.cannotRead": (fileName, reason) => {
    const details = {
      "cannot-read": "не удалось прочитать документ",
      "no-text": "не найден извлекаемый текст",
      "too-large": "размер файла превышает 20 МиБ",
      "too-long": "извлечённый текст превышает лимит в 500 000 символов",
      timeout: "время извлечения текста истекло",
    };
    return `Не удалось прочитать вложение «${fileName}»: ${details[reason]}.`;
  },
  "attachment.dismiss": "Закрыть",

  // MessagesArea
  "checkpoint.revertTitle": "Вернуться к этой точке",
  "checkpoint.retryFromHere": "Повторить отсюда",
  "checkpoint.forkFromHere": "Ответвить отсюда",
  "scrollToBottom.ariaLabel": "Прокрутить вниз",

  // Undo/Redo
  "header.undo": "Отменить",
  "header.redo": "Повторить",

  // PermissionView
  "permission.title": "Разрешения",
  "permission.allow": "Разрешить",
  "permission.once": "Однократно",
  "permission.deny": "Отклонить",

  // QuestionView
  "question.submit": "Отправить",
  "question.reject": "Отклонить",
  "question.customPlaceholder": "Введите свой ответ...",

  // SessionList
  "session.noSessions": "Нет сессий",
  "session.untitled": "Без названия",
  "session.delete": "Удалить",
  "session.select": "Выбрать сессию",

  // Time (relative)
  "time.now": "сейчас",
  "time.minutes": (n: number) => `${n}мин`,
  "time.hours": (n: number) => `${n}ч`,
  "time.days": (n: number) => `${n}д`,

  // ToolPartView - category labels
  "tool.read": "Чтение",
  "tool.edit": "Редактирование",
  "tool.create": "Создание",
  "tool.run": "Запуск",
  "tool.search": "Поиск",
  "tool.tool": "Инструмент",
  "tool.toggleDetails": "Переключить детали",
  "tool.outputUnavailable": "[Не удалось отобразить вывод инструмента]",
  "tool.completed": (done: number, total: number) => `${done}/${total} завершено`,
  "tool.moreLines": (n: number) => `… ещё ${n} строк`,
  "tool.addLines": (n: number) => `+${n} строк`,
  "tool.todos": (done: number, total: number) => `${done}/${total} задач`,

  // ModelSelector
  "model.selectModel": "Выбрать модель",
  "model.notConnected": "Не подключено",
  "model.connectedOnly": "Только подключённые",
  "model.showAll": "Показать всех провайдеров",
  "model.hideDisconnected": "Скрыть отключённых провайдеров",
  "model.searchPlaceholder": "Поиск моделей...",
  "model.noSearchResults": "Нет подходящих моделей",
  "model.recent": "Недавние",
  "model.effort.default": "По умолчанию",
  "model.effort.select": "Выбрать уровень усилий",

  // AgentSelector
  "agent.selectAgent": "Выбрать агента",
  "agent.agents": "Агенты",

  // TodoHeader
  "todo.label": "Задачи",
  "todo.toggleList": "Переключить список задач",

  // ShellResultView
  "shell.title": "Shell",

  "config.yes": "Да",
  "config.no": "Нет",
  "config.required": "Требуется",
  "config.notRequired": "Не требуется",
  "config.mcp": "MCP",
  "config.mcpEmpty": "Серверы MCP не настроены. Настройте через конфигурацию проекта или глобальную конфигурацию.",
  "config.mcpTrust":
    "Установленные пользователем инструменты MCP не изолированы запретами на редактирование/shell от Scout.",
  "config.mcpLocked": "Заблокировано системной или управляемой политикой.",

  // ToolConfigPanel
  "config.title": "Настройки",
  "config.projectConfig": "Настройки проекта",
  "config.globalConfig": "Глобальные настройки",

  "config.close": "Закрыть",
  "config.sandbox": "Песочница",
  "config.sandboxChatTools": "Изолировать инструменты Chat в песочнице",
  "config.sandboxInherited": "Унаследовано из VS Code",
  "config.sandboxWorkspaceOverride": (mode: string) => `Переопределение рабочей области: ${mode}`,
  "config.sandboxReset": "Использовать настройку VS Code",
  "config.sandboxNetwork": "Разрешить сетевой доступ",
  "config.sandboxNetworkEnabledDescription":
    "Ограничения файловой системы сохраняются, а исходящий сетевой доступ разрешён.",
  "config.sandboxLocalOnlyDescription":
    "Только локальная работа: ограничения файловой системы сохраняются, а сетевой доступ вне loopback запрещён.",
  "config.sandboxUnsupported": "Песочница Chat не поддерживается на этой платформе.",
  "config.sandboxManaged": "Настройки песочницы Chat управляются и не могут быть изменены.",
  "config.sandboxApplying": "Применение настроек песочницы…",
  "config.sandboxError": (error: string) => `Ошибка песочницы: ${error}`,

  // Reasoning review (availability-gated)
  "config.reasoningReview": "Проверка рассуждений",
  "config.reasoningReviewEnable": "Включить проверку рассуждений",
  "config.reasoningReviewWorkspaceOptOut": "Отказаться в этом рабочем пространстве",
  "config.reasoningReviewDescription":
    "Проверяет ответы на этом хосте, когда среда проверки рассуждений доступна. Отказ рабочего пространства переопределяет глобальную настройку для этого рабочего пространства.",
  "config.reasoningReviewEffective": (enabled: boolean) =>
    enabled ? "Включена в этом рабочем пространстве" : "Отключена в этом рабочем пространстве",
  "reasoningReview.action": "Проверить аргумент",
  "reasoningReview.cancel": "Отменить проверку",
  "reasoningReview.cancelling": "Отмена проверки…",
  "reasoningReview.inProgress": "Проверка выполняется",
  "reasoningReview.cancelled": "Проверка отменена.",
  "reasoningReview.resultLabel": "Проверка аргумента",
  "reasoningReview.boundaryLabel": "Ограничения проверки",
  "reasoningReview.statusLabel": "Статус",
  "reasoningReview.evidenceLabel": "Доказательства",
  "reasoningReview.assumptionsLabel": "Предположения",
  "reasoningReview.challengesLabel": "Открытые возражения",
  "reasoningReview.status.notReviewed": "Не проверено",
  "reasoningReview.status.reviewing": "Проверяется",
  "reasoningReview.status.structurallyChecked": "Структура проверена",
  "reasoningReview.status.conditional": "Условный",
  "reasoningReview.status.unresolved": "Не разрешено",
  "reasoningReview.status.refuted": "Опровергнуто",
  "reasoningReview.status.blocked": "Заблокировано",
  "reasoningReview.status.auditFailed": "Проверка не удалась",
  "reasoningReview.status.unavailable": "Недоступно",
  "reasoningReview.evidence.notAssessed": "Не оценено",
  "reasoningReview.evidence.notRequired": "Не требуется",
  "reasoningReview.evidence.sourceRecorded": "Источник записан",
  "reasoningReview.evidence.unverified": "Не проверено",
  "reasoningReview.evidence.humanVerified": "Проверено человеком",
  "reasoningReview.evidence.conflicted": "Конфликт",
  "reasoningReview.severity.critical": "Критическое",
  "reasoningReview.severity.major": "Высокое",
  "reasoningReview.severity.minor": "Низкое",
  "reasoningReview.severity.note": "Примечание",
  "reasoningReview.stage.claimProjection": "Проекция утверждений AF",
  "reasoningReview.stage.adversarialReview": "Проверка проверяющим/верификатором",

  // Reasoning assist lifecycle
  "reasoningAssist.title": "Помощник рассуждений",
  "reasoningAssist.stage.assessing": "Оценка запроса",
  "reasoningAssist.stage.mapping": "Составление структуры аргумента",
  "reasoningAssist.stage.recording": "Запись структуры",
  "reasoningAssist.stage.critiquing": "Проверка возражений",
  "reasoningAssist.stage.preparing": "Подготовка ответа",
  "reasoningAssist.stage.applied": "Помощник применён",
  "reasoningAssist.toggleDetails": "Развернуть или свернуть помощника рассуждений",
  "reasoningAssist.candidateConclusion": "Предварительный вывод",
  "reasoningAssist.assumptions": "Предположения",
  "reasoningAssist.evidenceBoundary": "Граница доказательств",
  "reasoningAssist.afRecordedStructure": "Структура записана в AF",
  "reasoningAssist.afNotAvailable": "Структура AF недоступна",

  // Language setting
  "config.language": "Язык",
  "config.langAuto": "Автоматически (VS Code)",
  "config.langEn": "English",
  "config.langJa": "日本語",
  "config.langZhCn": "简体中文",
  "config.langKo": "한국어",
  "config.langZhTw": "繁體中文",
  "config.langEs": "Español",
  "config.langPtBr": "Português (Brasil)",
  "config.langRu": "Русский",

  "config.thinking": "Рассуждения",
  "config.showAllThinking": "Показывать все рассуждения",

  // Sound notification
  "config.sound": "Звуковое уведомление",
  "config.soundResponseComplete": "Ответ завершён",
  "config.soundPermissionRequest": "Запрос разрешения",
  "config.soundQuestionAsked": "Вопрос",
  "config.soundError": "Ошибка",
  "config.soundVolume": "Громкость",

  // FileChangesHeader
  "fileChanges.title": "Изменения файлов",
  "fileChanges.noChanges": "Нет изменений файлов",
  "fileChanges.openDiff": "Открыть в редакторе различий",
  "fileChanges.toggle": "Изменения файлов",
  "fileChanges.binaryUnavailable": "Двоичный файл: содержимое нельзя показать.",
  "fileChanges.contentUnavailable": "Содержимое этого изменения недоступно.",

  // Share
  "share.share": "Поделиться сессией",
  "share.unshare": "Отменить общий доступ",
  "share.copied": "Ссылка скопирована в буфер обмена",

  // ChildSession
  "childSession.agent": "Агент",
  "childSession.backToParent": "Вернуться к родительской сессии",

  // Context menu sections
  "input.section.files": "Файлы",
  "input.section.agents": "Субагенты",
  "input.section.skills": "Навыки",
  "input.section.shell": "Режим Shell",

  // AgentMention
  "input.noAgents": "Нет доступных субагентов",
  "input.noSkills": "Нет доступных навыков",
  "input.type.skill": "Навык",
  "input.type.command": "Команда",
};
