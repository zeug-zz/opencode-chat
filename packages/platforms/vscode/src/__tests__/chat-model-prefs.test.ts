import { describe, expect, it, vi } from "vitest";
import { CHAT_MODEL_PREFS_KEY, VscodeChatModelPrefsStore } from "../chat-model-prefs";

function createMemento(initialValue: unknown) {
  let value = initialValue;
  return {
    get: vi.fn(() => value),
    update: vi.fn(async (_key: string, nextValue: unknown) => {
      value = nextValue;
    }),
  };
}

describe("VscodeChatModelPrefsStore", () => {
  it("round-trips the model and optional variant through workspace state", async () => {
    const memento = createMemento(undefined);
    const store = new VscodeChatModelPrefsStore(memento);
    const selection = { providerID: "openai", modelID: "gpt-5.4", variant: "high" };

    await store.write(selection);

    expect(memento.update).toHaveBeenCalledWith(CHAT_MODEL_PREFS_KEY, selection);
    expect(store.read()).toEqual(selection);
    expect(memento.get).toHaveBeenCalledWith(CHAT_MODEL_PREFS_KEY);
  });

  it.each([
    ["non-string provider", { providerID: 7, modelID: "model" }],
    ["overlong model", { providerID: "provider", modelID: "m".repeat(257) }],
    ["control character in variant", { providerID: "provider", modelID: "model", variant: "high\u0007" }],
  ])("rejects a stored preference with %s", (_description, value) => {
    const store = new VscodeChatModelPrefsStore(createMemento(value));

    expect(store.read()).toBeUndefined();
  });

  it("keeps selections isolated in separate workspace-state mementos", async () => {
    const firstWorkspace = new VscodeChatModelPrefsStore(createMemento(undefined));
    const secondWorkspace = new VscodeChatModelPrefsStore(createMemento(undefined));

    await firstWorkspace.write({ providerID: "openai", modelID: "gpt-5.4" });
    await secondWorkspace.write({ providerID: "anthropic", modelID: "claude-4-opus", variant: "medium" });

    expect(firstWorkspace.read()).toEqual({ providerID: "openai", modelID: "gpt-5.4" });
    expect(secondWorkspace.read()).toEqual({
      providerID: "anthropic",
      modelID: "claude-4-opus",
      variant: "medium",
    });
  });
});
