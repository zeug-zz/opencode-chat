import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { readGlobalConfigModel } from "../index";

const temporaryDirectories: string[] = [];

function createConfigDirectory(): string {
  const scratchDirectory = resolve(process.cwd(), "tmp");
  mkdirSync(scratchDirectory, { recursive: true });
  const configDirectory = mkdtempSync(join(scratchDirectory, "global-config-model-"));
  temporaryDirectories.push(configDirectory);
  return configDirectory;
}

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

describe("readGlobalConfigModel", () => {
  it("reads comments and trailing commas from opencode.jsonc", () => {
    const configDirectory = createConfigDirectory();
    writeFileSync(
      join(configDirectory, "opencode.jsonc"),
      `{
        // The global default is deliberately documented.
        "model": "anthropic/claude-opus",
        "unused": [1, 2,],
      }`,
    );

    expect(readGlobalConfigModel(configDirectory)).toBe("anthropic/claude-opus");
  });

  it("prefers opencode.jsonc when both global config files define a model", () => {
    const configDirectory = createConfigDirectory();
    writeFileSync(join(configDirectory, "opencode.jsonc"), '{"model":"anthropic/claude-opus"}');
    writeFileSync(join(configDirectory, "opencode.json"), '{"model":"openai/gpt-5.4"}');

    expect(readGlobalConfigModel(configDirectory)).toBe("anthropic/claude-opus");
  });

  it("reads opencode.json when opencode.jsonc is missing", () => {
    const configDirectory = createConfigDirectory();
    writeFileSync(join(configDirectory, "opencode.json"), '{"model":"openai/gpt-5.4"}');

    expect(readGlobalConfigModel(configDirectory)).toBe("openai/gpt-5.4");
  });

  it("normalizes the V2 object model form", () => {
    const configDirectory = createConfigDirectory();
    writeFileSync(
      join(configDirectory, "opencode.jsonc"),
      '{"model":{"providerID":"claude-code","model":"opus","variant":"high"}}',
    );

    expect(readGlobalConfigModel(configDirectory)).toBe("claude-code/opus");
  });

  it("returns undefined for malformed config", () => {
    const configDirectory = createConfigDirectory();
    writeFileSync(join(configDirectory, "opencode.jsonc"), '{"model":');

    expect(readGlobalConfigModel(configDirectory)).toBeUndefined();
  });

  it("returns undefined when neither config file exists", () => {
    const configDirectory = createConfigDirectory();

    expect(readGlobalConfigModel(configDirectory)).toBeUndefined();
  });
});
