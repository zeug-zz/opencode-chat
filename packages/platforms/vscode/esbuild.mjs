import { cp } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";
import { cleanExtensionDist } from "./scripts/clean-extension-dist.mjs";

const watch = process.argv.includes("--watch");

const resolveFromHere = (relativePath) => fileURLToPath(new URL(relativePath, import.meta.url));

await cleanExtensionDist(resolveFromHere("./dist"));
await cp(
  resolveFromHere("../../agents/opencode/src/scribe-context-plugin"),
  resolveFromHere("./dist/scribe-context-plugin"),
  { recursive: true },
);

/** @type {esbuild.BuildOptions} */
const buildOptions = {
  entryPoints: ["src/extension.ts"],
  bundle: true,
  outfile: "dist/extension.js",
  external: ["vscode"],
  format: "cjs",
  platform: "node",
  target: "node22",
  sourcemap: true,
  // @opencode/client is bundled into the extension.
  mainFields: ["module", "main"],
  // ワークスペースパッケージはビルド済み dist ではなくソースから直接バンドルする
  // （vitest.config.ext.ts のエイリアスと同じ解決方法に揃える）
  alias: {
    "@opencode-chat/core": resolveFromHere("../../core/src/index.ts"),
    "@opencode-chat/agent-opencode": resolveFromHere("../../agents/opencode/src/index.ts"),
  },
};

const hostBuildOptions = {
  ...buildOptions,
  external: ["vscode", "./document-attachment-extractor.js"],
};

const documentExtractorBuildOptions = {
  ...buildOptions,
  entryPoints: ["src/document-attachment-extractor.ts"],
  outfile: "dist/document-attachment-extractor.js",
  sourcemap: false,
  external: ["vscode", "./document-attachment-pdf.js", "./document-attachment-docx.js"],
};

const pdfExtractorBuildOptions = {
  ...buildOptions,
  entryPoints: ["src/document-attachment-pdf.ts"],
  outfile: "dist/document-attachment-pdf.js",
  sourcemap: false,
};

const docxExtractorBuildOptions = {
  ...buildOptions,
  entryPoints: ["src/document-attachment-docx.ts"],
  outfile: "dist/document-attachment-docx.js",
  sourcemap: false,
};

if (watch) {
  const contexts = await Promise.all(
    [hostBuildOptions, documentExtractorBuildOptions, pdfExtractorBuildOptions, docxExtractorBuildOptions].map(
      (options) => esbuild.context(options),
    ),
  );
  await Promise.all(contexts.map((ctx) => ctx.watch()));
  console.log("Watching for changes...");
} else {
  await Promise.all(
    [hostBuildOptions, documentExtractorBuildOptions, pdfExtractorBuildOptions, docxExtractorBuildOptions].map(
      (options) => esbuild.build(options),
    ),
  );
}
