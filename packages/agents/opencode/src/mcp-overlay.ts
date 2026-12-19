import type { McpInventory, McpServerDefinition } from "./mcp-inventory";

export type McpOverlay = {
  mcp: {
    timeout?: { startup?: number; catalog?: number; execution?: number };
    servers: Record<string, McpServerDefinition>;
  };
};

export function buildSelectedMcpToolPatterns(prefs: Readonly<Record<string, unknown>> | undefined): string[] {
  const patterns = new Set<string>();
  for (const [name, enabled] of Object.entries(prefs ?? {})) {
    if (enabled !== true) continue;

    const namespace = name.replace(/[^a-zA-Z0-9_-]/g, "_");
    if (!namespace || namespace.toLowerCase() === "hindsight") continue;

    patterns.add(`${namespace}_*`);
  }
  return [...patterns].sort();
}

export function buildMcpOverlay(inventory: McpInventory, prefs: Record<string, boolean>): McpOverlay {
  const servers: Record<string, McpServerDefinition> = Object.create(null) as Record<string, McpServerDefinition>;
  for (const name of Object.keys(inventory.servers).sort()) {
    const selectedDefinition = structuredClone(inventory.servers[name].definition);
    // Native V2 uses `disabled`; a selected ordinary server may override that
    // field, while native system/managed configuration loads later and wins.
    selectedDefinition.disabled = prefs[name] !== true;
    servers[name] = selectedDefinition;
  }
  return { mcp: { ...(inventory.timeout ? { timeout: { ...inventory.timeout } } : {}), servers } };
}
