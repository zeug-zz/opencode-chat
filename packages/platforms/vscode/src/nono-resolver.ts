import { execFile as nodeExecFile, spawn as nodeSpawn } from "node:child_process";
import { accessSync, constants as fsConstants, readdirSync } from "node:fs";
import { homedir as nodeHomedir } from "node:os";
import * as path from "node:path";
import type { OpenCodeLaunchBackend } from "@opencode-chat/agent-opencode";

export type CompanionLaunchBackend = OpenCodeLaunchBackend;

/** Retained as the documented profile name used by compatibility callers. */
export const DOCUMENTED_NONO_PROFILE = "opencode" as const;
const NONO_PREFLIGHT_TIMEOUT_MS = 1_500;
const NONO_PROFILE_LIST_MAX_BUFFER = 64 * 1024;

type ExecFile = (
  file: string,
  args: string[],
  options: { timeout: number; maxBuffer: number; windowsHide: boolean },
  callback: (error: Error | null, stdout: string, stderr: string) => void,
) => void;
type ReadDirectory = (path: string) => string[];
type ExitCodeRunner = (file: string, args: string[], timeoutMs: number) => Promise<void>;

export type NonoResolution = {
  backend: CompanionLaunchBackend;
  executablePath?: string;
  profile?: string;
  diagnostic: NonoDiagnostic;
};

export type NonoDiagnostic =
  | "disabled"
  | "unsupported-platform"
  | "resolved-and-preflighted"
  | "missing-executable"
  | "non-executable"
  | "preflight-failed"
  | "preflight-output-limit"
  | "preflight-unsupported";

export type NonoResolverOptions = {
  env?: NodeJS.ProcessEnv;
  platform?: NodeJS.Platform;
  access?: typeof accessSync;
  execFile?: ExecFile;
  runExitCodeOnly?: ExitCodeRunner;
  readDirectory?: ReadDirectory;
  homedir?: typeof nodeHomedir;
  selectedProfile?: string;
};

type CachedResolution = Promise<NonoResolution>;
const resolutionCache = new Map<string, CachedResolution>();

function supportedPlatform(platform: NodeJS.Platform): boolean {
  return platform === "darwin" || platform === "linux";
}

function cacheKey(
  enabled: boolean,
  env: NodeJS.ProcessEnv,
  platform: NodeJS.Platform,
  selectedProfile?: string,
): string {
  // Values are used only as a cache key; they are never included in diagnostics.
  return [
    platform,
    enabled ? "on" : "off",
    selectedProfile ?? "",
    env.NONO_BIN ?? "",
    env.PATH ?? "",
    env.XDG_CONFIG_HOME ?? "",
  ].join("\u0000");
}

function executableCandidates(env: NodeJS.ProcessEnv, platform: NodeJS.Platform): string[] {
  if (!supportedPlatform(platform)) return [];

  const candidates = [
    env.NONO_BIN,
    "/opt/homebrew/bin/nono",
    "/usr/local/bin/nono",
    "/usr/bin/nono",
    "/bin/nono",
    ...(env.PATH ?? "")
      .split(":")
      .filter((directory) => path.posix.isAbsolute(directory))
      .map((directory) => path.posix.join(directory, "nono")),
  ];

  return [
    ...new Set(
      candidates.filter(
        (candidate): candidate is string => typeof candidate === "string" && path.posix.isAbsolute(candidate),
      ),
    ),
  ];
}

function userProfileDirectory(env: NodeJS.ProcessEnv, homedir: typeof nodeHomedir): string {
  const configHome = env.XDG_CONFIG_HOME;
  return path.join(
    configHome && path.posix.isAbsolute(configHome) ? configHome : path.join(homedir(), ".config"),
    "nono",
    "profiles",
  );
}

function safeProfileName(value: string): boolean {
  return /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(value) && value !== "." && value !== "..";
}

function profileNamesFromListing(stdout: string, directoryEntries: string[]): string[] {
  const entries = new Set(
    directoryEntries
      .filter((entry) => entry.endsWith(".json"))
      .map((entry) => entry.slice(0, -5))
      .filter((entry) => entry !== DOCUMENTED_NONO_PROFILE)
      .filter(safeProfileName),
  );
  const names: string[] = [];
  let inUserSection = false;
  for (const line of stdout.split(/\r?\n/)) {
    if (/^\s*User\s*\(/.test(line)) {
      inUserSection = true;
      continue;
    }
    if (inUserSection && /^\s*[A-Za-z][A-Za-z ]*:\s*$/.test(line)) break;
    if (!inUserSection) continue;
    const match = line.match(/^\s{4}([^\s]+)(?:\s{2,}|$)/);
    if (match && safeProfileName(match[1]) && entries.has(match[1])) names.push(match[1]);
  }
  return [...new Set(names)].sort();
}

function boundedDiagnostic(error: unknown): NonoDiagnostic {
  if (!error || typeof error !== "object") return "preflight-failed";
  const code = "code" in error ? error.code : undefined;
  if (code === "ETIMEDOUT") return "preflight-unsupported";
  if (code === "ERR_CHILD_PROCESS_STDIO_MAXBUFFER") return "preflight-output-limit";
  if (code === "ENOENT") return "missing-executable";
  if (code === "ENOTSUP" || code === "ENOSYS") return "preflight-unsupported";
  return "preflight-failed";
}

async function preflight(
  executablePath: string,
  profile: string,
  runExitCodeOnly: ExitCodeRunner,
): Promise<NonoDiagnostic> {
  const run = (args: string[]): Promise<void> => runExitCodeOnly(executablePath, args, NONO_PREFLIGHT_TIMEOUT_MS);
  try {
    await run(["--version"]);
    // This is an inspection-only command. It validates a name returned by
    // nono's profile listing, without reading the profile's policy contents.
    await run(["profile", "show", profile]);
    return "resolved-and-preflighted";
  } catch (error) {
    return boundedDiagnostic(error);
  }
}

export function runExitCodeOnlyProcess(file: string, args: string[], timeoutMs: number): Promise<void> {
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs <= 0) {
    return Promise.reject(new RangeError("Process timeout must be a positive integer"));
  }

  return new Promise<void>((resolve, reject) => {
    const child = nodeSpawn(file, args, {
      stdio: ["ignore", "ignore", "ignore"],
      shell: false,
      windowsHide: true,
    });
    let settled = false;
    let timer: ReturnType<typeof setTimeout>;
    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (error) reject(error);
      else resolve();
    };

    timer = setTimeout(() => {
      const timeoutError = Object.assign(new Error("Process timed out"), { code: "ETIMEDOUT" });
      try {
        child.kill("SIGKILL");
      } catch (error) {
        finish(error instanceof Error ? error : timeoutError);
        return;
      }
      finish(timeoutError);
    }, timeoutMs);
    child.once("error", finish);
    child.once("close", (code) => {
      if (code === 0) finish();
      else finish(new Error("Process exited unsuccessfully"));
    });
  });
}

export type NonoProfileDiscovery = {
  profiles: string[];
  diagnostic?: "preflight-output-limit";
};

export async function discoverNonoProfiles(options: NonoResolverOptions = {}): Promise<NonoProfileDiscovery> {
  const platform = options.platform ?? process.platform;
  if (!supportedPlatform(platform)) return { profiles: [] };
  const env = options.env ?? process.env;
  const readDirectory = options.readDirectory ?? readdirSync;
  const homedir = options.homedir ?? nodeHomedir;
  const candidates = env.NONO_BIN ? [env.NONO_BIN] : executableCandidates(env, platform);
  let outputLimitExceeded = false;
  for (const candidate of candidates) {
    if (!path.posix.isAbsolute(candidate)) continue;
    try {
      (options.access ?? accessSync)(candidate, fsConstants.X_OK);
    } catch {
      continue;
    }
    const directory = userProfileDirectory(env, homedir);
    let entries: string[];
    try {
      entries = readDirectory(directory);
    } catch {
      continue;
    }
    const result = await new Promise<{ stdout?: string; outputLimitExceeded: boolean }>((resolve) => {
      (options.execFile ?? nodeExecFile)(
        candidate,
        ["profile", "list"],
        { timeout: NONO_PREFLIGHT_TIMEOUT_MS, maxBuffer: NONO_PROFILE_LIST_MAX_BUFFER, windowsHide: true },
        (error, stdout) => {
          if (error) {
            resolve({ outputLimitExceeded: boundedDiagnostic(error) === "preflight-output-limit" });
            return;
          }
          resolve({ stdout, outputLimitExceeded: false });
        },
      );
    });
    if (result.outputLimitExceeded) {
      outputLimitExceeded = true;
      continue;
    }
    if (result.stdout !== undefined) {
      const profiles = profileNamesFromListing(result.stdout, entries);
      if (profiles.length > 0) return { profiles };
    }
  }
  return outputLimitExceeded ? { profiles: [], diagnostic: "preflight-output-limit" } : { profiles: [] };
}

function effectiveProfile(selectedProfile?: string): string {
  return selectedProfile ?? DOCUMENTED_NONO_PROFILE;
}

async function resolveNonoBackendUncached(
  enabled: boolean,
  options: Required<Pick<NonoResolverOptions, "env" | "platform" | "access" | "execFile" | "runExitCodeOnly">> &
    Pick<NonoResolverOptions, "selectedProfile">,
): Promise<NonoResolution> {
  if (!enabled) return { backend: "sdk", diagnostic: "disabled" };
  if (!supportedPlatform(options.platform)) return { backend: "vscode", diagnostic: "unsupported-platform" };
  const profile = effectiveProfile(options.selectedProfile);
  if (!safeProfileName(profile)) return { backend: "vscode", diagnostic: "missing-executable" };

  const explicitCandidate = options.env.NONO_BIN;
  if (explicitCandidate) {
    if (!path.posix.isAbsolute(explicitCandidate)) {
      return { backend: "vscode", diagnostic: "non-executable" };
    }
    try {
      options.access(explicitCandidate, fsConstants.X_OK);
    } catch {
      return { backend: "vscode", diagnostic: "non-executable" };
    }
    const discovery = options.selectedProfile
      ? await discoverNonoProfiles({ ...options, access: () => undefined })
      : undefined;
    if (discovery && !discovery.profiles.includes(profile)) {
      return { backend: "vscode", diagnostic: discovery.diagnostic ?? "missing-executable" };
    }
    const diagnostic = await preflight(explicitCandidate, profile, options.runExitCodeOnly);
    return diagnostic === "resolved-and-preflighted"
      ? {
          backend: "nono",
          executablePath: explicitCandidate,
          profile,
          diagnostic,
        }
      : { backend: "vscode", diagnostic };
  }

  let foundCandidate = false;
  let lastPreflightDiagnostic: NonoDiagnostic = "preflight-failed";
  for (const candidate of executableCandidates(options.env, options.platform)) {
    try {
      options.access(candidate, fsConstants.X_OK);
      foundCandidate = true;
    } catch {
      continue;
    }

    if (options.selectedProfile) {
      const discovery = await discoverNonoProfiles({ ...options, env: options.env });
      if (!discovery.profiles.includes(profile)) {
        lastPreflightDiagnostic = discovery.diagnostic ?? "missing-executable";
        continue;
      }
    }
    const diagnostic = await preflight(candidate, profile, options.runExitCodeOnly);
    lastPreflightDiagnostic = diagnostic;
    if (diagnostic === "resolved-and-preflighted") {
      return {
        backend: "nono",
        executablePath: candidate,
        profile,
        diagnostic,
      };
    }
  }

  return {
    backend: "vscode",
    diagnostic: foundCandidate ? lastPreflightDiagnostic : "missing-executable",
  };
}

/** Resolve once per environment/platform/settings tuple for the connection. */
export function resolveNonoBackend(enabled: boolean, options: NonoResolverOptions = {}): Promise<NonoResolution> {
  const resolved = {
    env: options.env ?? process.env,
    platform: options.platform ?? process.platform,
    access: options.access ?? accessSync,
    execFile: options.execFile ?? nodeExecFile,
    runExitCodeOnly: options.runExitCodeOnly ?? runExitCodeOnlyProcess,
    readDirectory: options.readDirectory ?? readdirSync,
    homedir: options.homedir ?? nodeHomedir,
    selectedProfile: options.selectedProfile,
  };
  const key = cacheKey(enabled, resolved.env, resolved.platform, resolved.selectedProfile);
  const cached = resolutionCache.get(key);
  if (cached) return cached;

  const resolution = resolveNonoBackendUncached(enabled, resolved);
  resolutionCache.set(key, resolution);
  return resolution;
}

/** Test and connection-lifecycle seam; production callers normally keep the cache. */
export function clearNonoBackendResolutionCache(): void {
  resolutionCache.clear();
}
