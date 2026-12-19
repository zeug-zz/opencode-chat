import { execFile as nodeExecFile } from "node:child_process";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearNonoBackendResolutionCache,
  discoverNonoProfiles,
  resolveNonoBackend,
  runExitCodeOnlyProcess,
} from "../nono-resolver";

const executable = "/opt/homebrew/bin/nono";
const listing =
  "nono profile: 2 profiles\n\n  Built-in:\n    default\n\n  User (/home/test/.config/nono/profiles):\n    opencode-local       extends opencode\n    unsafe/name          invalid\n";

function successfulExitCodeRunner(): Promise<void> {
  return Promise.resolve();
}

function execFor(
  _file: string,
  args: string[],
  _options: { timeout: number; maxBuffer: number; windowsHide: boolean },
  callback: (error: Error | null, stdout: string, stderr: string) => void,
): void {
  callback(null, args[1] === "list" ? listing : "nono 1.0.0", "policy contents must not escape");
}

describe("nono profile discovery and resolution", () => {
  beforeEach(() => clearNonoBackendResolutionCache());

  it("discovers only safe user profile names through nono introspection", async () => {
    const execFile = vi.fn(execFor);
    await expect(
      discoverNonoProfiles({
        platform: "darwin",
        env: { NONO_BIN: executable, XDG_CONFIG_HOME: "/home/test/.config" },
        access: vi.fn(),
        readDirectory: vi.fn(() => ["opencode-local.json", "unsafe-name.json", "not-a-profile.txt"]),
        homedir: vi.fn(() => "/home/test"),
        execFile,
      }),
    ).resolves.toEqual({ profiles: ["opencode-local"] });
    expect(execFile).toHaveBeenCalledWith(
      executable,
      ["profile", "list"],
      expect.objectContaining({ timeout: 1_500, maxBuffer: 64 * 1024 }),
      expect.any(Function),
    );
  });

  it("parses safe profile names from profile-list output below the 64 KiB ceiling", async () => {
    const execFile = vi.fn(
      (
        _file: string,
        _args: string[],
        options: { timeout: number; maxBuffer: number; windowsHide: boolean },
        callback: (error: Error | null, stdout: string, stderr: string) => void,
      ) => {
        expect(options.maxBuffer).toBe(64 * 1024);
        callback(null, `${listing}${"x".repeat(48 * 1024)}`, "");
      },
    );

    await expect(
      discoverNonoProfiles({
        platform: "darwin",
        env: { NONO_BIN: executable, XDG_CONFIG_HOME: "/home/test/.config" },
        access: vi.fn(),
        readDirectory: vi.fn(() => ["opencode-local.json", "unsafe-name.json"]),
        homedir: vi.fn(() => "/home/test"),
        execFile,
      }),
    ).resolves.toEqual({ profiles: ["opencode-local"] });
  });

  it("reports profile-list buffer exhaustion without parsing or exposing truncated profiles", async () => {
    const oversizedOutput = `${listing}${"x".repeat(70 * 1024)}`;
    const script = `process.stdout.write(${JSON.stringify(oversizedOutput)});`;
    const execFile = vi.fn(
      (
        _file: string,
        _args: string[],
        options: { timeout: number; maxBuffer: number; windowsHide: boolean },
        callback: (error: Error | null, stdout: string, stderr: string) => void,
      ) => {
        expect(options.maxBuffer).toBe(64 * 1024);
        nodeExecFile(process.execPath, ["-e", script], options, callback);
      },
    );

    await expect(
      discoverNonoProfiles({
        platform: "darwin",
        env: { NONO_BIN: executable, XDG_CONFIG_HOME: "/home/test/.config" },
        access: vi.fn(),
        readDirectory: vi.fn(() => ["opencode-local.json"]),
        homedir: vi.fn(() => "/home/test"),
        execFile,
      }),
    ).resolves.toEqual({ profiles: [], diagnostic: "preflight-output-limit" });

    clearNonoBackendResolutionCache();
    await expect(
      resolveNonoBackend(true, {
        platform: "darwin",
        env: { NONO_BIN: executable },
        selectedProfile: "opencode-local",
        access: vi.fn(),
        readDirectory: vi.fn(() => ["opencode-local.json"]),
        homedir: vi.fn(() => "/home/test"),
        execFile,
        runExitCodeOnly: vi.fn(successfulExitCodeRunner),
      }),
    ).resolves.toMatchObject({ backend: "vscode", diagnostic: "preflight-output-limit" });
  });

  it("reads only the documented XDG/default profile directory", async () => {
    const readDirectory = vi.fn(() => ["opencode-local.json"]);
    await discoverNonoProfiles({
      platform: "linux",
      env: { NONO_BIN: executable },
      access: vi.fn(),
      readDirectory,
      homedir: vi.fn(() => "/home/test"),
      execFile: vi.fn(execFor),
    });
    expect(readDirectory).toHaveBeenCalledWith("/home/test/.config/nono/profiles");
  });

  it("uses the configured XDG profile directory when it is absolute", async () => {
    const readDirectory = vi.fn(() => ["opencode-local.json"]);
    await discoverNonoProfiles({
      platform: "linux",
      env: { NONO_BIN: executable, XDG_CONFIG_HOME: "/custom/config" },
      access: vi.fn(),
      readDirectory,
      homedir: vi.fn(() => "/home/test"),
      execFile: vi.fn(execFor),
    });
    expect(readDirectory).toHaveBeenCalledWith("/custom/config/nono/profiles");
  });

  it("falls back without probing when the profile directory is missing or malformed", async () => {
    const execFile = vi.fn(execFor);
    await expect(
      resolveNonoBackend(true, {
        platform: "linux",
        env: { NONO_BIN: executable },
        selectedProfile: "opencode-local",
        access: vi.fn(),
        readDirectory: vi.fn(() => {
          throw new Error("missing profile directory");
        }),
        homedir: vi.fn(() => "/home/test"),
        execFile,
        runExitCodeOnly: vi.fn(successfulExitCodeRunner),
      }),
    ).resolves.toMatchObject({ backend: "vscode" });
    expect(execFile).not.toHaveBeenCalledWith(
      executable,
      ["profile", "show", "opencode-local"],
      expect.anything(),
      expect.anything(),
    );

    clearNonoBackendResolutionCache();
    await expect(
      resolveNonoBackend(true, {
        platform: "linux",
        env: { NONO_BIN: executable },
        selectedProfile: "opencode-local",
        access: vi.fn(),
        readDirectory: vi.fn(() => ["malformed.json", "../escape.json", "unsafe/name.json"]),
        homedir: vi.fn(() => "/home/test"),
        execFile,
        runExitCodeOnly: vi.fn(successfulExitCodeRunner),
      }),
    ).resolves.toMatchObject({ backend: "vscode" });
    expect(execFile).not.toHaveBeenCalledWith(
      executable,
      ["profile", "show", "opencode-local"],
      expect.anything(),
      expect.anything(),
    );
  });

  it("defaults to the built-in opencode profile without auto-selecting a custom profile", async () => {
    const execFile = vi.fn(execFor);
    const runExitCodeOnly = vi.fn(successfulExitCodeRunner);
    await expect(
      resolveNonoBackend(true, {
        platform: "linux",
        env: { NONO_BIN: executable },
        access: vi.fn(),
        readDirectory: vi.fn(() => ["opencode-local.json"]),
        homedir: vi.fn(() => "/home/test"),
        execFile,
        runExitCodeOnly,
      }),
    ).resolves.toMatchObject({ backend: "nono", profile: "opencode" });
    expect(runExitCodeOnly).toHaveBeenNthCalledWith(1, executable, ["--version"], 1_500);
    expect(runExitCodeOnly).toHaveBeenNthCalledWith(2, executable, ["profile", "show", "opencode"], 1_500);
    expect(execFile).not.toHaveBeenCalled();
  });

  it("uses the injected exit-code runner for the explicitly selected profile", async () => {
    const execFile = vi.fn(execFor);
    const runExitCodeOnly = vi.fn(successfulExitCodeRunner);
    await expect(
      resolveNonoBackend(true, {
        platform: "darwin",
        env: { NONO_BIN: executable },
        selectedProfile: "opencode-local",
        access: vi.fn(),
        readDirectory: vi.fn(() => ["opencode-local.json"]),
        homedir: vi.fn(() => "/home/test"),
        execFile,
        runExitCodeOnly,
      }),
    ).resolves.toMatchObject({ backend: "nono", profile: "opencode-local" });
    expect(runExitCodeOnly).toHaveBeenNthCalledWith(1, executable, ["--version"], 1_500);
    expect(runExitCodeOnly).toHaveBeenNthCalledWith(2, executable, ["profile", "show", "opencode-local"], 1_500);
    expect(execFile).toHaveBeenCalledWith(
      executable,
      ["profile", "list"],
      expect.objectContaining({ timeout: 1_500, maxBuffer: 64 * 1024 }),
      expect.any(Function),
    );
  });

  it("discards successful version and profile-show output larger than the former buffer", async () => {
    const output = "output".repeat(2_000);
    const script = `process.stdout.write(${JSON.stringify(output)}); process.stderr.write(${JSON.stringify(output)});`;

    await expect(runExitCodeOnlyProcess(process.execPath, ["-e", script], 1_500)).resolves.toBeUndefined();
  });

  it("rejects a non-zero child exit and maps preflight failures to bounded diagnostics", async () => {
    await expect(runExitCodeOnlyProcess(process.execPath, ["-e", "process.exit(3)"], 1_500)).rejects.toThrow(
      "Process exited unsuccessfully",
    );

    await expect(
      resolveNonoBackend(true, {
        platform: "darwin",
        env: { NONO_BIN: executable },
        access: vi.fn(),
        runExitCodeOnly: vi.fn(async () => {
          throw new Error("Process exited unsuccessfully");
        }),
      }),
    ).resolves.toMatchObject({ backend: "vscode", diagnostic: "preflight-failed" });
  });

  it("kills a timed-out child and maps the existing timeout diagnostic", async () => {
    await expect(
      runExitCodeOnlyProcess(process.execPath, ["-e", "setTimeout(() => {}, 1_000)"], 50),
    ).rejects.toMatchObject({ code: "ETIMEDOUT" });

    const timeoutError = Object.assign(new Error("Process timed out"), { code: "ETIMEDOUT" });
    await expect(
      resolveNonoBackend(true, {
        platform: "darwin",
        env: { NONO_BIN: executable },
        access: vi.fn(),
        runExitCodeOnly: vi.fn(() => Promise.reject(timeoutError)),
      }),
    ).resolves.toMatchObject({ backend: "vscode", diagnostic: "preflight-unsupported" });
  });

  it("maps ENOENT from the real child runner to missing-executable", async () => {
    await expect(
      resolveNonoBackend(true, {
        platform: "darwin",
        env: { NONO_BIN: "/nono-resolver-tests/does-not-exist" },
        access: vi.fn(),
      }),
    ).resolves.toMatchObject({ backend: "vscode", diagnostic: "missing-executable" });
  });

  it("preflights only an explicitly selected discovered profile", async () => {
    const execFile = vi.fn(execFor);
    const runExitCodeOnly = vi.fn(successfulExitCodeRunner);
    await expect(
      resolveNonoBackend(true, {
        platform: "darwin",
        env: { NONO_BIN: executable },
        selectedProfile: "opencode-local",
        access: vi.fn(),
        readDirectory: vi.fn(() => ["opencode-local.json"]),
        homedir: vi.fn(() => "/home/test"),
        execFile,
        runExitCodeOnly,
      }),
    ).resolves.toMatchObject({ backend: "nono", profile: "opencode-local" });
    expect(runExitCodeOnly).toHaveBeenCalledWith(executable, ["profile", "show", "opencode-local"], 1_500);
  });

  it("rejects an invalid selection before executable or profile discovery", async () => {
    const access = vi.fn();
    const readDirectory = vi.fn();
    const execFile = vi.fn(execFor);

    await expect(
      resolveNonoBackend(true, {
        platform: "darwin",
        env: { NONO_BIN: executable },
        selectedProfile: "unsafe/profile",
        access,
        readDirectory,
        execFile,
      }),
    ).resolves.toMatchObject({ backend: "vscode" });
    expect(access).not.toHaveBeenCalled();
    expect(readDirectory).not.toHaveBeenCalled();
    expect(execFile).not.toHaveBeenCalled();
  });

  it("caches the complete selected-profile decision for reconnects", async () => {
    const execFile = vi.fn(execFor);
    const runExitCodeOnly = vi.fn(successfulExitCodeRunner);
    const options = {
      platform: "darwin" as const,
      env: { NONO_BIN: executable },
      selectedProfile: "opencode-local",
      access: vi.fn(),
      readDirectory: vi.fn(() => ["opencode-local.json"]),
      homedir: vi.fn(() => "/home/test"),
      execFile,
      runExitCodeOnly,
    };

    const first = await resolveNonoBackend(true, options);
    const second = await resolveNonoBackend(true, options);

    expect(second).toEqual(first);
    expect(second).toMatchObject({ backend: "nono", executablePath: executable, profile: "opencode-local" });
    expect(execFile).toHaveBeenCalledTimes(1);
    expect(runExitCodeOnly).toHaveBeenCalledTimes(2);
  });

  it("degrades safely on Windows and sandbox-off without probing", async () => {
    const access = vi.fn();
    const execFile = vi.fn(execFor);
    await expect(
      resolveNonoBackend(true, { platform: "win32", env: { NONO_BIN: "C:\\nono.exe" }, access, execFile }),
    ).resolves.toMatchObject({ backend: "vscode" });
    await expect(
      resolveNonoBackend(false, { platform: "darwin", env: { NONO_BIN: executable }, access, execFile }),
    ).resolves.toMatchObject({ backend: "sdk" });
    expect(access).not.toHaveBeenCalled();
    expect(execFile).not.toHaveBeenCalled();
  });
});
