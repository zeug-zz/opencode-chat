import { describe, expect, it } from "vitest";
import { buildMcpOverlay, buildSelectedMcpToolPatterns } from "../mcp-overlay";

describe("buildSelectedMcpToolPatterns", () => {
  it("sanitizes, deduplicates, and sorts only strictly selected server namespaces", () => {
    expect(
      buildSelectedMcpToolPatterns({
        "pdf-reader": true,
        "name.with!punctuation": true,
        "a.b": true,
        a_b: true,
        "context-mode": true,
        unticked: false,
        truthy: 1,
      }),
    ).toEqual(["a_b_*", "context-mode_*", "name_with_punctuation_*", "pdf-reader_*"]);
  });

  it("derives the context-mode MCP namespace through the normal sanitizer", () => {
    expect(buildSelectedMcpToolPatterns({ "context-mode": true })).toEqual(["context-mode_*"]);
    expect(buildSelectedMcpToolPatterns({ "context-mode": false, "context-mode-copy": true })).toEqual([
      "context-mode-copy_*",
    ]);
  });

  it("does not derive patterns from the reserved Hindsight or empty namespaces", () => {
    expect(buildSelectedMcpToolPatterns({ hindsight: true })).toEqual([]);
    expect(buildSelectedMcpToolPatterns({ Hindsight: true })).toEqual([]);
    expect(buildSelectedMcpToolPatterns({ "": true })).toEqual([]);
  });
});

describe("buildMcpOverlay", () => {
  it("copies selected full native definitions and suppresses unselected servers", () => {
    const result = buildMcpOverlay(
      {
        servers: {
          selected: {
            definition: { type: "local", command: ["fixture"], environment: { KEY: "fixture-secret" } },
            source: "fixture.json",
            explicitlyDisabled: false,
            transport: "stdio",
          },
          unselected: {
            definition: { type: "remote", url: "https://fixture.invalid", codemode: false },
            source: "fixture.json",
            explicitlyDisabled: false,
            transport: "http",
          },
        },
        locked: [],
        qualificationGaps: [],
      },
      { selected: true },
    );

    expect(result).toEqual({
      mcp: {
        servers: {
          selected: { type: "local", command: ["fixture"], environment: { KEY: "fixture-secret" }, disabled: false },
          unselected: { type: "remote", url: "https://fixture.invalid", codemode: false, disabled: true },
        },
      },
    });
  });

  it("overrides ordinary config-disabled selection without changing Code Mode", () => {
    const result = buildMcpOverlay(
      {
        servers: {
          selected: {
            definition: { type: "remote", url: "https://fixture.invalid", disabled: true },
            source: "fixture.json",
            explicitlyDisabled: true,
            transport: "http",
          },
        },
        locked: [],
        qualificationGaps: [],
      },
      { selected: true },
    );
    expect(result.mcp.servers.selected).toEqual({ type: "remote", url: "https://fixture.invalid", disabled: false });
    expect(Object.hasOwn(result.mcp.servers.selected, "codemode")).toBe(false);
  });

  it("ignores unknown preferences and never emits their definitions", () => {
    const result = buildMcpOverlay(
      {
        servers: {
          known: {
            definition: { type: "local", command: ["fixture"] },
            source: "fixture.json",
            explicitlyDisabled: false,
            transport: "stdio",
          },
        },
        locked: [],
        qualificationGaps: [],
      },
      { known: false, unknown: true },
    );
    expect(result.mcp.servers).toEqual({ known: { type: "local", command: ["fixture"], disabled: true } });
  });
});
