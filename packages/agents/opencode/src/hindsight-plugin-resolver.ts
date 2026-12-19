import { existsSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, join, normalize, parse, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { OpenCodePluginEntry } from "./launch-config";

export const APPROVED_HINDSIGHT_PACKAGE = "@vectorize-io/hindsight-coding-agents";

export type HindsightPluginEntry = OpenCodePluginEntry;

export type EffectiveOpenCodeConfiguration = {
  readonly plugins?: readonly OpenCodePluginEntry[];
  readonly model?: string;
};

export type HindsightPackageMetadata = {
  readonly name: string;
  readonly packageRoot: string;
  readonly runtimePaths?: readonly string[];
  readonly configurationPaths?: readonly string[];
};

export type HindsightPackageMetadataReader = (
  pluginReference: string,
) => HindsightPackageMetadata | undefined | Promise<HindsightPackageMetadata | undefined>;

export type HindsightPluginResolution = Readonly<{
  readonly packageName: typeof APPROVED_HINDSIGHT_PACKAGE;
  readonly pluginReference: string;
  readonly packageRoot?: string;
  readonly runtimePaths: readonly string[];
  readonly configurationPaths: readonly string[];
}>;

const MAX_CONFIG_BYTES = 256 * 1024;
const MAX_METADATA_BYTES = 64 * 1024;
const MAX_MODEL_LENGTH = 256;

function parseJsonc(source: string): Record<string, unknown> | undefined {
  if (source.length > MAX_CONFIG_BYTES) return undefined;
  let withoutComments = "";
  let inString = false;
  let escaped = false;
  let blockComment = false;
  let lineComment = false;
  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    const next = source[index + 1];
    if (lineComment) {
      if (character === "\n" || character === "\r") {
        lineComment = false;
        withoutComments += character;
      } else withoutComments += " ";
      continue;
    }
    if (blockComment) {
      if (character === "*" && next === "/") {
        blockComment = false;
        withoutComments += "  ";
        index += 1;
      } else withoutComments += character === "\n" || character === "\r" ? character : " ";
      continue;
    }
    if (inString) {
      withoutComments += character;
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (character === '"') inString = false;
    } else if (character === '"') {
      inString = true;
      withoutComments += character;
    } else if (character === "/" && next === "/") {
      lineComment = true;
      withoutComments += "  ";
      index += 1;
    } else if (character === "/" && next === "*") {
      blockComment = true;
      withoutComments += "  ";
      index += 1;
    } else withoutComments += character;
  }
  if (blockComment) return undefined;
  try {
    const value: unknown = JSON.parse(removeTrailingCommas(withoutComments));
    return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined;
  } catch {
    return undefined;
  }
}

function normalizeConfigModel(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  if (isRecord(value) && typeof value.providerID === "string" && typeof value.model === "string") {
    if (value.providerID.length > 0 && value.model.length > 0) return `${value.providerID}/${value.model}`;
  }
  return undefined;
}

/** Reads the configured global model without executing any config entries. */
export function readGlobalConfigModel(configDir: string): string | undefined {
  for (const name of ["opencode.jsonc", "opencode.json"]) {
    try {
      const config = parseJsonc(readFileSync(join(configDir, name), "utf8"));
      if (!config) continue;
      const model = normalizeConfigModel(config.model);
      if (model !== undefined) return model;
    } catch {
      // Missing and unreadable optional config files do not prevent fallback.
    }
  }
  return undefined;
}

function removeTrailingCommas(source: string): string {
  let result = "";
  let inString = false;
  let escaped = false;
  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (inString) {
      result += character;
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (character === '"') inString = false;
      continue;
    }
    if (character === '"') {
      inString = true;
      result += character;
      continue;
    }
    if (character === ",") {
      let next = index + 1;
      while (/\s/.test(source[next] ?? "")) next += 1;
      if (source[next] === "}" || source[next] === "]") continue;
    }
    result += character;
  }
  return result;
}

function projectConfigDirectories(workspaceRoot: string): string[] {
  const directories: string[] = [];
  let current = resolve(workspaceRoot);
  while (true) {
    directories.push(current);
    if (existsSync(join(current, ".git"))) break;
    const parent = dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return directories.reverse();
}

/** Reads config layers only; it never loads or executes a plugin. */
export function readEffectiveOpenCodeConfiguration(
  globalConfigDir: string,
  workspaceRoot: string,
): EffectiveOpenCodeConfiguration {
  const plugins: OpenCodePluginEntry[] = [];
  let model: string | undefined;
  const read = (directory: string): void => {
    for (const name of ["opencode.json", "opencode.jsonc"]) {
      try {
        const config = parseJsonc(readFileSync(join(directory, name), "utf8"));
        if (config) {
          for (const entry of normalizePluginEntries(config.plugin, config.plugins, directory)) plugins.push(entry);
        }
        const configuredModel = config?.model;
        if (
          typeof configuredModel === "string" &&
          configuredModel.trim().length > 0 &&
          configuredModel.length <= MAX_MODEL_LENGTH
        ) {
          model = configuredModel.trim();
        }
      } catch {
        // Missing and malformed optional layers are ignored by the preflight.
      }
    }
  };
  read(globalConfigDir);
  for (const directory of projectConfigDirectories(workspaceRoot)) read(directory);
  return { plugins, ...(model === undefined ? {} : { model }) };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cloneJsonValue(value: unknown): unknown | undefined {
  if (value === null || typeof value === "string" || typeof value === "boolean") return value;
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  if (Array.isArray(value)) {
    const cloned = value.map(cloneJsonValue);
    return cloned.some((entry) => entry === undefined) ? undefined : cloned;
  }
  if (isRecord(value)) {
    const cloned: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) {
      const copied = cloneJsonValue(item);
      if (copied === undefined) return undefined;
      Object.defineProperty(cloned, key, { value: copied, enumerable: true, configurable: true, writable: true });
    }
    return cloned;
  }
  return undefined;
}

function normalizePluginReference(reference: string, originDirectory: string): string {
  if (reference.startsWith("file://")) {
    try {
      return fileURLToPath(reference);
    } catch {
      return reference;
    }
  }
  return reference.startsWith("./") || reference.startsWith("../") ? resolve(originDirectory, reference) : reference;
}

function normalizePluginEntries(legacy: unknown, native: unknown, originDirectory: string): OpenCodePluginEntry[] {
  const result: OpenCodePluginEntry[] = [];
  const normalizeEntry = (entry: unknown, allowLegacyTuple: boolean): OpenCodePluginEntry | undefined => {
    if (typeof entry === "string") return normalizePluginReference(entry, originDirectory);
    if (allowLegacyTuple && Array.isArray(entry)) {
      if (typeof entry[0] !== "string" || entry.length !== 2) return undefined;
      if (!isRecord(entry[1])) return undefined;
      const options = cloneJsonValue(entry[1]);
      return options && isRecord(options)
        ? { package: normalizePluginReference(entry[0], originDirectory), options }
        : undefined;
    }
    if (allowLegacyTuple || !isRecord(entry) || typeof entry.package !== "string") return undefined;
    if (entry.options === undefined) return { package: normalizePluginReference(entry.package, originDirectory) };
    if (!isRecord(entry.options)) return undefined;
    const options = cloneJsonValue(entry.options);
    return options && isRecord(options)
      ? { package: normalizePluginReference(entry.package, originDirectory), options }
      : undefined;
  };
  const append = (entries: unknown, allowLegacyTuple: boolean): void => {
    for (const entry of Array.isArray(entries) ? entries : []) {
      const normalized = normalizeEntry(entry, allowLegacyTuple);
      if (normalized !== undefined) result.push(normalized);
    }
  };
  append(legacy, true);
  append(native, false);
  return result;
}

/** Safe default reader for local entries. Only package identity and paths escape. */
export function readHindsightPackageMetadata(pluginReference: string): HindsightPackageMetadata | undefined {
  if (!isAbsoluteSafePath(pluginReference)) return undefined;
  let candidate = normalize(pluginReference);
  for (let depth = 0; depth < 4; depth += 1) {
    try {
      const raw = readFileSync(join(candidate, "package.json"), "utf8");
      if (raw.length > MAX_METADATA_BYTES) return undefined;
      const metadata: unknown = JSON.parse(raw);
      if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) return undefined;
      const name = (metadata as { name?: unknown }).name;
      return name === APPROVED_HINDSIGHT_PACKAGE && isAbsoluteSafePath(candidate)
        ? { name, packageRoot: candidate }
        : undefined;
    } catch {
      candidate = dirname(candidate);
    }
  }
  return undefined;
}

function pluginReference(entry: unknown): string | undefined {
  if (typeof entry === "string") return entry;
  if (isRecord(entry) && typeof entry.package === "string") return entry.package;
  return undefined;
}

function isAbsoluteSafePath(value: unknown): value is string {
  if (typeof value !== "string" || !isAbsolute(value)) return false;
  const normalized = normalize(value);
  if (normalized === parse(normalized).root || normalized !== value) return false;
  return !value.split("/").includes("..");
}

function normalizePaths(paths: unknown): readonly string[] | undefined {
  if (paths === undefined) return [];
  if (!Array.isArray(paths)) return undefined;
  const normalized = new Set<string>();
  for (const path of paths) {
    if (!isAbsoluteSafePath(path)) return undefined;
    normalized.add(path);
  }
  return [...normalized].sort();
}

function isApprovedPackageReference(reference: string): boolean {
  return reference === APPROVED_HINDSIGHT_PACKAGE;
}

function isLocalReference(reference: string): boolean {
  return isAbsolute(reference);
}

function metadataIsApproved(metadata: HindsightPackageMetadata | undefined): metadata is HindsightPackageMetadata {
  return Boolean(metadata && metadata.name === APPROVED_HINDSIGHT_PACKAGE && isAbsoluteSafePath(metadata.packageRoot));
}

/**
 * Resolves the one explicitly approved Hindsight entry without loading plugin
 * code. The metadata reader is intentionally the only injectable dependency.
 */
export async function resolveHindsightPlugin(
  configuration: EffectiveOpenCodeConfiguration,
  readPackageMetadata: HindsightPackageMetadataReader,
): Promise<HindsightPluginResolution | undefined> {
  if (!Array.isArray(configuration.plugins)) return undefined;

  for (const entry of configuration.plugins) {
    const reference = pluginReference(entry);
    if (!reference) continue;

    let metadata: HindsightPackageMetadata | undefined;
    if (isApprovedPackageReference(reference)) {
      metadata = undefined;
    } else if (isLocalReference(reference)) {
      try {
        metadata = await readPackageMetadata(reference);
      } catch {
        continue;
      }
      if (!metadataIsApproved(metadata)) continue;
    } else {
      continue;
    }

    return Object.freeze({
      packageName: APPROVED_HINDSIGHT_PACKAGE,
      pluginReference: reference,
      ...(metadata ? { packageRoot: metadata.packageRoot } : {}),
      // Native provider state belongs to the selected launch backend. Never
      // reconstruct profile/state paths into the compatibility policy.
      runtimePaths: [],
      configurationPaths: [],
    });
  }

  return undefined;
}
