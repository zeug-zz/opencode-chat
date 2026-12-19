import type * as vscode from "vscode";

export const CHAT_MODEL_PREFS_KEY = "opencodeScribe.selectedModel";
const MODEL_PREFERENCE_PART_MAX_LENGTH = 256;

export type ChatModelPreference = Readonly<{
  providerID: string;
  modelID: string;
  variant?: string;
}>;

export interface ChatModelPrefsStore {
  read(): ChatModelPreference | undefined;
  write(selection: ChatModelPreference | undefined): Promise<void>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSafeModelPart(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= MODEL_PREFERENCE_PART_MAX_LENGTH &&
    !containsControlCharacters(value)
  );
}

function containsControlCharacters(value: string): boolean {
  for (const character of value) {
    const code = character.charCodeAt(0);
    if (code <= 0x1f || (code >= 0x7f && code <= 0x9f)) return true;
  }
  return false;
}

export function sanitizeChatModelPreference(value: unknown): ChatModelPreference | undefined {
  if (!isRecord(value) || !isSafeModelPart(value.providerID) || !isSafeModelPart(value.modelID)) return undefined;
  if (value.variant !== undefined && !isSafeModelPart(value.variant)) return undefined;

  return {
    providerID: value.providerID,
    modelID: value.modelID,
    ...(value.variant === undefined ? {} : { variant: value.variant }),
  };
}

export class VscodeChatModelPrefsStore implements ChatModelPrefsStore {
  constructor(private readonly workspaceState: Pick<vscode.Memento, "get" | "update">) {}

  read(): ChatModelPreference | undefined {
    return sanitizeChatModelPreference(this.workspaceState.get<unknown>(CHAT_MODEL_PREFS_KEY));
  }

  async write(selection: ChatModelPreference | undefined): Promise<void> {
    await this.workspaceState.update(CHAT_MODEL_PREFS_KEY, sanitizeChatModelPreference(selection));
  }
}
