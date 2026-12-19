import type { LocaleSchema } from "./en";

export const es: LocaleSchema = {
  // ChatHeader
  "header.sessions": "Sesiones",
  "header.title.fallback": "OpenCode Scribe",
  "header.newChat": "Nuevo chat",

  // EmptyState
  "empty.title": "OpenCode Scribe",
  "empty.description": "Inicia una nueva conversación para comenzar.",
  "empty.newChat": "Nuevo chat",

  // InputArea
  "input.addContext": "Añadir contexto",
  "input.searchFiles": "Buscar archivos...",
  "input.noFiles": "No se encontraron archivos",
  "input.remove": "Eliminar",
  "input.placeholder": "Pregunta a OpenCode... (escribe # para adjuntar archivos)",
  "input.addFile": (name: string) => `Añadir ${name}`,
  "input.openTerminal": "Pasar al TUI",
  "input.contextMemory": "Memoria contextual",
  "input.shellMode": "Modo Shell",
  "input.placeholder.shell": "Ingresa un comando de shell...",
  "input.settings": "Configuración",
  "input.reasoningReviewOn": "Revisión del razonamiento: activada",
  "input.reasoningReviewOff": "Revisión del razonamiento: desactivada",
  "input.reasoningReviewBlocked":
    "La revisión del razonamiento está bloqueada por la configuración del espacio de trabajo",
  "input.stop": "Detener",
  "input.send": "Enviar",
  "input.queued": (count: number) => `En cola: ${count}`,
  "input.queuedAriaLabel": (count: number) => `${count} ${count === 1 ? "mensaje en cola" : "mensajes en cola"}`,

  // MessageItem
  "message.fileFallback": "archivo",
  "message.clickToEdit": "Haz clic para editar",
  "message.cancel": "Cancelar",
  "message.send": "Enviar",
  "message.thought": "Pensamiento",
  "message.thinking": "Pensando…",
  "message.toggleThought": "Alternar detalles de pensamiento",
  "message.copyMarkdown": "Copiar Markdown",
  "message.moreActions": "More actions",

  "attachment.cannotRead": (fileName, reason) => {
    const details = {
      "cannot-read": "no se pudo leer el documento",
      "no-text": "no se encontró texto extraíble",
      "too-large": "el archivo supera el límite de 20 MiB",
      "too-long": "el texto extraído supera el límite de 500.000 caracteres",
      timeout: "se agotó el tiempo de extracción de texto",
    };
    return `No se pudo leer el archivo adjunto "${fileName}": ${details[reason]}.`;
  },
  "attachment.dismiss": "Cerrar",

  // MessagesArea
  "checkpoint.revertTitle": "Revertir a este punto",
  "checkpoint.retryFromHere": "Reintentar desde aquí",
  "checkpoint.forkFromHere": "Bifurcar desde aquí",
  "scrollToBottom.ariaLabel": "Desplazarse al final",

  // Undo/Redo
  "header.undo": "Deshacer",
  "header.redo": "Rehacer",

  // PermissionView
  "permission.title": "Permisos",
  "permission.allow": "Permitir",
  "permission.once": "Solo una vez",
  "permission.deny": "Denegar",

  // QuestionView
  "question.submit": "Enviar",
  "question.reject": "Rechazar",
  "question.customPlaceholder": "Escribir una respuesta personalizada...",

  // SessionList
  "session.noSessions": "Sin sesiones",
  "session.untitled": "Sin título",
  "session.delete": "Eliminar",
  "session.select": "Seleccionar sesión",

  // Time (relative)
  "time.now": "ahora",
  "time.minutes": (n: number) => `${n}min`,
  "time.hours": (n: number) => `${n}h`,
  "time.days": (n: number) => `${n}d`,

  // ToolPartView - category labels
  "tool.read": "Leer",
  "tool.edit": "Editar",
  "tool.create": "Crear",
  "tool.run": "Ejecutar",
  "tool.search": "Buscar",
  "tool.tool": "Herramienta",
  "tool.toggleDetails": "Alternar detalles",
  "tool.outputUnavailable": "[No se pudo mostrar la salida de la herramienta]",
  "tool.completed": (done: number, total: number) => `${done}/${total} completados`,
  "tool.moreLines": (n: number) => `… +${n} líneas más`,
  "tool.addLines": (n: number) => `+${n} líneas`,
  "tool.todos": (done: number, total: number) => `${done}/${total} tareas`,

  // ModelSelector
  "model.selectModel": "Seleccionar modelo",
  "model.notConnected": "No conectado",
  "model.connectedOnly": "Solo conectados",
  "model.showAll": "Mostrar todos los proveedores",
  "model.hideDisconnected": "Ocultar proveedores desconectados",
  "model.searchPlaceholder": "Buscar modelos...",
  "model.noSearchResults": "No hay modelos coincidentes",
  "model.recent": "Reciente",
  "model.effort.default": "Predeterminado",
  "model.effort.select": "Seleccionar esfuerzo",

  // AgentSelector
  "agent.selectAgent": "Seleccionar agente",
  "agent.agents": "Agentes",

  // TodoHeader
  "todo.label": "Tareas",
  "todo.toggleList": "Alternar lista de tareas",

  // ShellResultView
  "shell.title": "Shell",

  "config.yes": "Sí",
  "config.no": "No",
  "config.required": "Obligatoria",
  "config.notRequired": "No obligatoria",
  "config.mcp": "MCP",
  "config.mcpEmpty":
    "No hay servidores MCP configurados. Configura mediante Configuración del Proyecto o Configuración Global.",
  "config.mcpTrust":
    "Las herramientas MCP instaladas por el usuario no están aisladas por las denegaciones de edición/shell de Scout.",
  "config.mcpLocked": "Bloqueado por la política del sistema o administrada.",

  // ToolConfigPanel
  "config.title": "Configuración",
  "config.projectConfig": "Configuración del proyecto",
  "config.globalConfig": "Configuración global",

  "config.close": "Cerrar",
  "config.sandbox": "Aislamiento",
  "config.sandboxChatTools": "Aislar las herramientas de Chat",
  "config.sandboxInherited": "Heredado de VS Code",
  "config.sandboxWorkspaceOverride": (mode: string) => `Anulación del espacio de trabajo: ${mode}`,
  "config.sandboxReset": "Usar configuración de VS Code",
  "config.sandboxNetwork": "Permitir acceso a la red",
  "config.sandboxNetworkEnabledDescription":
    "Las restricciones del sistema de archivos siguen activas mientras se permite el acceso de red saliente.",
  "config.sandboxLocalOnlyDescription":
    "Solo local: las restricciones del sistema de archivos siguen activas y se deniega el acceso de red no local.",
  "config.sandboxUnsupported": "El aislamiento de Chat no es compatible con esta plataforma.",
  "config.sandboxManaged": "La configuración de aislamiento de Chat está administrada y no se puede cambiar.",
  "config.sandboxApplying": "Aplicando configuración de aislamiento…",
  "config.sandboxError": (error: string) => `Error de aislamiento: ${error}`,

  // Reasoning review (availability-gated)
  "config.reasoningReview": "Revisión de razonamiento",
  "config.reasoningReviewEnable": "Habilitar la revisión de razonamiento",
  "config.reasoningReviewWorkspaceOptOut": "Excluir en este espacio de trabajo",
  "config.reasoningReviewDescription":
    "Revisa las respuestas en este host cuando el entorno de revisión de razonamiento está disponible. La exclusión del espacio de trabajo anula la preferencia global en este espacio de trabajo.",
  "config.reasoningReviewEffective": (enabled: boolean) =>
    enabled ? "Activa en este espacio de trabajo" : "Inactiva en este espacio de trabajo",
  "reasoningReview.action": "Revisar argumento",
  "reasoningReview.cancel": "Cancelar revisión",
  "reasoningReview.cancelling": "Cancelando revisión…",
  "reasoningReview.inProgress": "Revisión en curso",
  "reasoningReview.cancelled": "Revisión cancelada.",
  "reasoningReview.resultLabel": "Revisión del argumento",
  "reasoningReview.boundaryLabel": "Límites de la revisión",
  "reasoningReview.statusLabel": "Estado",
  "reasoningReview.evidenceLabel": "Evidencia",
  "reasoningReview.assumptionsLabel": "Suposiciones",
  "reasoningReview.challengesLabel": "Objeciones abiertas",
  "reasoningReview.status.notReviewed": "Sin revisar",
  "reasoningReview.status.reviewing": "En revisión",
  "reasoningReview.status.structurallyChecked": "Estructura comprobada",
  "reasoningReview.status.conditional": "Condicional",
  "reasoningReview.status.unresolved": "Sin resolver",
  "reasoningReview.status.refuted": "Refutado",
  "reasoningReview.status.blocked": "Bloqueado",
  "reasoningReview.status.auditFailed": "Revisión fallida",
  "reasoningReview.status.unavailable": "No disponible",
  "reasoningReview.evidence.notAssessed": "Sin evaluar",
  "reasoningReview.evidence.notRequired": "No necesaria",
  "reasoningReview.evidence.sourceRecorded": "Fuente registrada",
  "reasoningReview.evidence.unverified": "Sin verificar",
  "reasoningReview.evidence.humanVerified": "Verificada por una persona",
  "reasoningReview.evidence.conflicted": "En conflicto",
  "reasoningReview.severity.critical": "Crítica",
  "reasoningReview.severity.major": "Importante",
  "reasoningReview.severity.minor": "Menor",
  "reasoningReview.severity.note": "Nota",
  "reasoningReview.stage.claimProjection": "Proyección de afirmaciones AF",
  "reasoningReview.stage.adversarialReview": "Revisión de proponente/verificador",

  // Reasoning assist lifecycle
  "reasoningAssist.title": "Asistencia de razonamiento",
  "reasoningAssist.stage.assessing": "Evaluando el mensaje",
  "reasoningAssist.stage.mapping": "Organizando el argumento",
  "reasoningAssist.stage.recording": "Registrando la estructura",
  "reasoningAssist.stage.critiquing": "Revisando objeciones",
  "reasoningAssist.stage.preparing": "Preparando la respuesta",
  "reasoningAssist.stage.applied": "Asistencia aplicada",
  "reasoningAssist.toggleDetails": "Expandir o contraer la asistencia de razonamiento",
  "reasoningAssist.candidateConclusion": "Conclusión candidata",
  "reasoningAssist.assumptions": "Supuestos",
  "reasoningAssist.evidenceBoundary": "Límite de evidencia",
  "reasoningAssist.afRecordedStructure": "Estructura registrada en AF",
  "reasoningAssist.afNotAvailable": "Estructura de AF no disponible",

  // Language setting
  "config.language": "Idioma",
  "config.langAuto": "Automático (VS Code)",
  "config.langEn": "English",
  "config.langJa": "日本語",
  "config.langZhCn": "简体中文",
  "config.langKo": "한국어",
  "config.langZhTw": "繁體中文",
  "config.langEs": "Español",
  "config.langPtBr": "Português (Brasil)",
  "config.langRu": "Русский",

  "config.thinking": "Pensamiento",
  "config.showAllThinking": "Mostrar todo el pensamiento",

  // Sound notification
  "config.sound": "Notificación de sonido",
  "config.soundResponseComplete": "Respuesta completada",
  "config.soundPermissionRequest": "Solicitud de permiso",
  "config.soundQuestionAsked": "Pregunta",
  "config.soundError": "Error",
  "config.soundVolume": "Volumen",

  // FileChangesHeader
  "fileChanges.title": "Cambios de archivos",
  "fileChanges.noChanges": "Sin cambios de archivos",
  "fileChanges.openDiff": "Abrir en editor de diferencias",
  "fileChanges.toggle": "Cambios de archivos",
  "fileChanges.binaryUnavailable": "Archivo binario: no se puede mostrar el contenido.",
  "fileChanges.contentUnavailable": "El contenido no está disponible para este cambio.",

  // Share
  "share.share": "Compartir sesión",
  "share.unshare": "Dejar de compartir",
  "share.copied": "URL de compartir copiada al portapapeles",

  // ChildSession
  "childSession.agent": "Agente",
  "childSession.backToParent": "Volver a la sesión principal",

  // Context menu sections
  "input.section.files": "Archivos",
  "input.section.agents": "Sub-agentes",
  "input.section.skills": "Habilidades",
  "input.section.shell": "Modo Shell",

  // AgentMention
  "input.noAgents": "No hay sub-agentes disponibles",
  "input.noSkills": "No hay habilidades disponibles",
  "input.type.skill": "Habilidad",
  "input.type.command": "Comando",
};
