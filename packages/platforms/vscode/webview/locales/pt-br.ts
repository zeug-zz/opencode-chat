import type { LocaleSchema } from "./en";

export const ptBr: LocaleSchema = {
  // ChatHeader
  "header.sessions": "Sessões",
  "header.title.fallback": "OpenCode Scribe",
  "header.newChat": "Novo chat",

  // EmptyState
  "empty.title": "OpenCode Scribe",
  "empty.description": "Inicie uma nova conversa para começar.",
  "empty.newChat": "Novo chat",

  // InputArea
  "input.addContext": "Adicionar contexto",
  "input.searchFiles": "Pesquisar arquivos...",
  "input.noFiles": "Nenhum arquivo encontrado",
  "input.remove": "Remover",
  "input.placeholder": "Pergunte ao OpenCode... (digite # para anexar arquivos)",
  "input.addFile": (name: string) => `Adicionar ${name}`,
  "input.openTerminal": "Passar para o TUI",
  "input.contextMemory": "Memória contextual",
  "input.shellMode": "Modo Shell",
  "input.placeholder.shell": "Digite um comando shell...",
  "input.settings": "Configurações",
  "input.reasoningReviewOn": "Revisão do raciocínio: ativada",
  "input.reasoningReviewOff": "Revisão do raciocínio: desativada",
  "input.reasoningReviewBlocked": "A revisão do raciocínio está bloqueada pelas configurações do espaço de trabalho",
  "input.stop": "Parar",
  "input.send": "Enviar",
  "input.queued": (count: number) => `Na fila: ${count}`,
  "input.queuedAriaLabel": (count: number) => `${count} ${count === 1 ? "prompt na fila" : "prompts na fila"}`,

  // MessageItem
  "message.fileFallback": "arquivo",
  "message.clickToEdit": "Clique para editar",
  "message.cancel": "Cancelar",
  "message.send": "Enviar",
  "message.thought": "Pensamento",
  "message.thinking": "Pensando…",
  "message.toggleThought": "Alternar detalhes do pensamento",
  "message.copyMarkdown": "Copiar Markdown",
  "message.moreActions": "More actions",

  "attachment.cannotRead": (fileName, reason) => {
    const details = {
      "cannot-read": "não foi possível ler o documento",
      "no-text": "nenhum texto extraível foi encontrado",
      "too-large": "o arquivo excede o limite de 20 MiB",
      "too-long": "o texto extraído excede o limite de 500.000 caracteres",
      timeout: "o tempo de extração do texto expirou",
    };
    return `Não foi possível ler o anexo "${fileName}": ${details[reason]}.`;
  },
  "attachment.dismiss": "Fechar",

  // MessagesArea
  "checkpoint.revertTitle": "Reverter para este ponto",
  "checkpoint.retryFromHere": "Tentar novamente daqui",
  "checkpoint.forkFromHere": "Ramificar daqui",
  "scrollToBottom.ariaLabel": "Rolar até o fim",

  // Undo/Redo
  "header.undo": "Desfazer",
  "header.redo": "Refazer",

  // PermissionView
  "permission.title": "Permissões",
  "permission.allow": "Permitir",
  "permission.once": "Apenas uma vez",
  "permission.deny": "Negar",

  // QuestionView
  "question.submit": "Enviar",
  "question.reject": "Rejeitar",
  "question.customPlaceholder": "Digite uma resposta personalizada...",

  // SessionList
  "session.noSessions": "Sem sessões",
  "session.untitled": "Sem título",
  "session.delete": "Excluir",
  "session.select": "Selecionar sessão",

  // Time (relative)
  "time.now": "agora",
  "time.minutes": (n: number) => `${n}min`,
  "time.hours": (n: number) => `${n}h`,
  "time.days": (n: number) => `${n}d`,

  // ToolPartView - category labels
  "tool.read": "Ler",
  "tool.edit": "Editar",
  "tool.create": "Criar",
  "tool.run": "Executar",
  "tool.search": "Pesquisar",
  "tool.tool": "Ferramenta",
  "tool.toggleDetails": "Alternar detalhes",
  "tool.outputUnavailable": "[Não foi possível exibir a saída da ferramenta]",
  "tool.completed": (done: number, total: number) => `${done}/${total} concluídos`,
  "tool.moreLines": (n: number) => `… +${n} linhas`,
  "tool.addLines": (n: number) => `+${n} linhas`,
  "tool.todos": (done: number, total: number) => `${done}/${total} tarefas`,

  // ModelSelector
  "model.selectModel": "Selecionar modelo",
  "model.notConnected": "Não conectado",
  "model.connectedOnly": "Apenas conectados",
  "model.showAll": "Mostrar todos os provedores",
  "model.hideDisconnected": "Ocultar provedores desconectados",
  "model.searchPlaceholder": "Pesquisar modelos...",
  "model.noSearchResults": "Nenhum modelo encontrado",
  "model.recent": "Recente",
  "model.effort.default": "Padrão",
  "model.effort.select": "Selecionar esforço",

  // AgentSelector
  "agent.selectAgent": "Selecionar agente",
  "agent.agents": "Agentes",

  // TodoHeader
  "todo.label": "Tarefas",
  "todo.toggleList": "Alternar lista de tarefas",

  // ShellResultView
  "shell.title": "Shell",

  "config.yes": "Sim",
  "config.no": "Não",
  "config.required": "Obrigatória",
  "config.notRequired": "Não obrigatória",
  "config.mcp": "MCP",
  "config.mcpEmpty": "Nenhum servidor MCP configurado. Configure via Configuração do Projeto ou Configuração Global.",
  "config.mcpTrust":
    "Ferramentas MCP instaladas pelo usuário não são isoladas pelas negações de edição/shell do Scout.",
  "config.mcpLocked": "Bloqueado por política do sistema ou gerenciada.",

  // ToolConfigPanel
  "config.title": "Configurações",
  "config.projectConfig": "Configuração do projeto",
  "config.globalConfig": "Configuração global",

  "config.close": "Fechar",
  "config.sandbox": "Sandbox",
  "config.sandboxChatTools": "Colocar ferramentas do Chat em sandbox",
  "config.sandboxInherited": "Herdado do VS Code",
  "config.sandboxWorkspaceOverride": (mode: string) => `Substituição do workspace: ${mode}`,
  "config.sandboxReset": "Usar configuração do VS Code",
  "config.sandboxNetwork": "Permitir acesso à rede",
  "config.sandboxNetworkEnabledDescription":
    "As restrições do sistema de arquivos permanecem ativas enquanto o acesso de saída à rede está habilitado.",
  "config.sandboxLocalOnlyDescription":
    "Operação somente local: as restrições do sistema de arquivos permanecem ativas e o acesso de rede não local é negado.",
  "config.sandboxUnsupported": "O sandbox do Chat não é compatível com esta plataforma.",
  "config.sandboxManaged": "As configurações de sandbox do Chat são gerenciadas e não podem ser alteradas.",
  "config.sandboxApplying": "Aplicando configurações de sandbox…",
  "config.sandboxError": (error: string) => `Erro de sandbox: ${error}`,

  // Reasoning review (availability-gated)
  "config.reasoningReview": "Revisão de raciocínio",
  "config.reasoningReviewEnable": "Ativar revisão de raciocínio",
  "config.reasoningReviewWorkspaceOptOut": "Optar por não participar neste workspace",
  "config.reasoningReviewDescription":
    "Revisa respostas neste host quando o runtime de revisão de raciocínio está disponível. A opção de não participação do workspace substitui a preferência global neste workspace.",
  "config.reasoningReviewEffective": (enabled: boolean) =>
    enabled ? "Ativa neste workspace" : "Inativa neste workspace",
  "reasoningReview.action": "Revisar argumento",
  "reasoningReview.cancel": "Cancelar revisão",
  "reasoningReview.cancelling": "Cancelando revisão…",
  "reasoningReview.inProgress": "Revisão em andamento",
  "reasoningReview.cancelled": "Revisão cancelada.",
  "reasoningReview.resultLabel": "Revisão do argumento",
  "reasoningReview.boundaryLabel": "Limites da revisão",
  "reasoningReview.statusLabel": "Status",
  "reasoningReview.evidenceLabel": "Evidência",
  "reasoningReview.assumptionsLabel": "Premissas",
  "reasoningReview.challengesLabel": "Objeções em aberto",
  "reasoningReview.status.notReviewed": "Não revisado",
  "reasoningReview.status.reviewing": "Em revisão",
  "reasoningReview.status.structurallyChecked": "Estrutura verificada",
  "reasoningReview.status.conditional": "Condicional",
  "reasoningReview.status.unresolved": "Não resolvido",
  "reasoningReview.status.refuted": "Refutado",
  "reasoningReview.status.blocked": "Bloqueado",
  "reasoningReview.status.auditFailed": "Falha na revisão",
  "reasoningReview.status.unavailable": "Indisponível",
  "reasoningReview.evidence.notAssessed": "Não avaliada",
  "reasoningReview.evidence.notRequired": "Não necessária",
  "reasoningReview.evidence.sourceRecorded": "Fonte registrada",
  "reasoningReview.evidence.unverified": "Não verificada",
  "reasoningReview.evidence.humanVerified": "Verificada por uma pessoa",
  "reasoningReview.evidence.conflicted": "Em conflito",
  "reasoningReview.severity.critical": "Crítica",
  "reasoningReview.severity.major": "Alta",
  "reasoningReview.severity.minor": "Baixa",
  "reasoningReview.severity.note": "Nota",
  "reasoningReview.stage.claimProjection": "Projeção de alegações AF",
  "reasoningReview.stage.adversarialReview": "Revisão do proponente/verificador",

  // Reasoning assist lifecycle
  "reasoningAssist.title": "Assistência de raciocínio",
  "reasoningAssist.stage.assessing": "Avaliando o prompt",
  "reasoningAssist.stage.mapping": "Mapeando o argumento",
  "reasoningAssist.stage.recording": "Registrando a estrutura",
  "reasoningAssist.stage.critiquing": "Revisando objeções",
  "reasoningAssist.stage.preparing": "Preparando a resposta",
  "reasoningAssist.stage.applied": "Assistência aplicada",
  "reasoningAssist.toggleDetails": "Expandir ou recolher a assistência de raciocínio",
  "reasoningAssist.candidateConclusion": "Conclusão candidata",
  "reasoningAssist.assumptions": "Suposições",
  "reasoningAssist.evidenceBoundary": "Limite das evidências",
  "reasoningAssist.afRecordedStructure": "Estrutura registrada no AF",
  "reasoningAssist.afNotAvailable": "Estrutura do AF indisponível",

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

  "config.thinking": "Pensamento",
  "config.showAllThinking": "Mostrar todo o pensamento",

  // Sound notification
  "config.sound": "Notificação sonora",
  "config.soundResponseComplete": "Resposta concluída",
  "config.soundPermissionRequest": "Solicitação de permissão",
  "config.soundQuestionAsked": "Pergunta",
  "config.soundError": "Erro",
  "config.soundVolume": "Volume",

  // FileChangesHeader
  "fileChanges.title": "Alterações de arquivos",
  "fileChanges.noChanges": "Sem alterações de arquivos",
  "fileChanges.openDiff": "Abrir no editor de diferenças",
  "fileChanges.toggle": "Alterações de arquivos",
  "fileChanges.binaryUnavailable": "Arquivo binário: o conteúdo não pode ser exibido.",
  "fileChanges.contentUnavailable": "O conteúdo não está disponível para esta alteração.",

  // Share
  "share.share": "Compartilhar sessão",
  "share.unshare": "Deixar de compartilhar",
  "share.copied": "URL de compartilhamento copiada para a área de transferência",

  // ChildSession
  "childSession.agent": "Agente",
  "childSession.backToParent": "Voltar à sessão principal",

  // Context menu sections
  "input.section.files": "Arquivos",
  "input.section.agents": "Sub-agentes",
  "input.section.skills": "Skills",
  "input.section.shell": "Modo Shell",

  // AgentMention
  "input.noAgents": "Nenhum sub-agente disponível",
  "input.noSkills": "Nenhuma skill disponível",
  "input.type.skill": "Skill",
  "input.type.command": "Comando",
};
