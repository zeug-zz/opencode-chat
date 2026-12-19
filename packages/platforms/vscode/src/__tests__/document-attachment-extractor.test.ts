import { copyFile, mkdir, mkdtemp, readFile, rm, truncate, writeFile } from "node:fs/promises";
import * as path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { extractDocumentAttachmentText } from "../document-attachment-extractor";
import { DOCUMENT_ATTACHMENT_MAX_INPUT_BYTES, DOCUMENT_ATTACHMENT_MAX_TEXT_CHARS } from "../document-attachment-policy";

const fixtureDirectory = path.join(__dirname, "fixtures");
const testDirectory = path.join(__dirname, ".document-attachment-tests");
const workspaces: string[] = [];

async function createWorkspace(): Promise<string> {
  await mkdir(testDirectory, { recursive: true });
  const workspace = await mkdtemp(path.join(testDirectory, "workspace-"));
  workspaces.push(workspace);
  await Promise.all(
    [
      "sample.pdf",
      "scanned.pdf",
      "no-text.pdf",
      "corrupt.pdf",
      "password-protected.pdf",
      "sample.docx",
      "too-long.docx",
    ].map((name) => copyFile(path.join(fixtureDirectory, name), path.join(workspace, name))),
  );
  return workspace;
}

beforeEach(async () => {
  workspaces.length = 0;
  await mkdir(testDirectory, { recursive: true });
});

afterEach(async () => {
  await Promise.all(workspaces.map((workspace) => rm(workspace, { recursive: true, force: true })));
  await rm(testDirectory, { recursive: true, force: true });
});

describe("document attachment text extraction", () => {
  it("extracts text from bounded PDF and DOCX fixtures", async () => {
    const workspace = await createWorkspace();

    await expect(extractDocumentAttachmentText(workspace, "sample.pdf")).resolves.toContain("PDF fixture text");
    await expect(extractDocumentAttachmentText(workspace, "sample.docx")).resolves.toContain("DOCX fixture text");
  });

  it("rejects documents outside the workspace without reading them", async () => {
    const workspace = await createWorkspace();

    await expect(
      extractDocumentAttachmentText(workspace, path.join(fixtureDirectory, "sample.pdf")),
    ).rejects.toMatchObject({ reason: "cannot-read" });
  });

  it("rejects oversized input before parsing", async () => {
    const workspace = await createWorkspace();
    const largePath = path.join(workspace, "large.pdf");
    await writeFile(largePath, Buffer.alloc(0));
    await truncate(largePath, DOCUMENT_ATTACHMENT_MAX_INPUT_BYTES + 1);

    await expect(extractDocumentAttachmentText(workspace, "large.pdf")).rejects.toMatchObject({
      reason: "too-large",
    });
  });

  it("reports corrupt and password-protected PDFs as unreadable without exposing parser errors", async () => {
    const workspace = await createWorkspace();

    await expect(extractDocumentAttachmentText(workspace, "corrupt.pdf")).rejects.toMatchObject({
      reason: "cannot-read",
    });
    await expect(extractDocumentAttachmentText(workspace, "password-protected.pdf")).rejects.toMatchObject({
      reason: "cannot-read",
    });
  });

  it("reports scanned and empty PDFs without attempting OCR", async () => {
    const workspace = await createWorkspace();

    await expect(extractDocumentAttachmentText(workspace, "scanned.pdf")).rejects.toMatchObject({
      reason: "no-text",
    });
    await expect(extractDocumentAttachmentText(workspace, "no-text.pdf")).rejects.toMatchObject({
      reason: "no-text",
    });
  });

  it("rejects extracted text beyond the output limit", async () => {
    const workspace = await createWorkspace();

    await expect(extractDocumentAttachmentText(workspace, "too-long.docx")).rejects.toMatchObject({
      reason: "too-long",
    });
  });

  it("rejects a DOCX whose declared expansion exceeds the input budget", async () => {
    const workspace = await createWorkspace();
    const docxPath = path.join(workspace, "expanded.docx");
    const bytes = await readFile(path.join(workspace, "sample.docx"));
    const centralDirectorySignature = Buffer.from([0x50, 0x4b, 0x01, 0x02]);
    const centralDirectoryOffset = bytes.indexOf(centralDirectorySignature);
    expect(centralDirectoryOffset).toBeGreaterThanOrEqual(0);
    bytes.writeUInt32LE(DOCUMENT_ATTACHMENT_MAX_INPUT_BYTES + 1, centralDirectoryOffset + 24);
    await writeFile(docxPath, bytes);

    await expect(extractDocumentAttachmentText(workspace, "expanded.docx")).rejects.toMatchObject({
      reason: "too-large",
    });
  });
});
