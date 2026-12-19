import { constants as fsConstants } from "node:fs";
import { open, realpath, stat } from "node:fs/promises";
import * as path from "node:path";
import {
  DOCUMENT_ATTACHMENT_EXTRACTION_TIMEOUT_MS,
  DOCUMENT_ATTACHMENT_MAX_INPUT_BYTES,
  DOCUMENT_ATTACHMENT_MAX_TEXT_CHARS,
  DocumentAttachmentExtractionError,
  getAttachmentReadFailureReason,
} from "./document-attachment-policy";

const READ_CHUNK_BYTES = 64 * 1024;

export type DocumentAttachmentTextExtractor = (workspacePath: string, filePath: string) => Promise<string>;

let extractionInFlight = false;

function fail(reason: ConstructorParameters<typeof DocumentAttachmentExtractionError>[0] = "cannot-read"): never {
  throw new DocumentAttachmentExtractionError(reason);
}

function isWithinDirectory(directory: string, candidate: string): boolean {
  const relative = path.relative(directory, candidate);
  return relative !== "" && relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

async function readBoundedAttachment(workspacePath: string, filePath: string, signal: AbortSignal): Promise<Buffer> {
  if (!path.isAbsolute(workspacePath) || typeof filePath !== "string" || filePath.length === 0) {
    fail();
  }

  const absolutePath = path.resolve(workspacePath, filePath);
  if (!isWithinDirectory(path.resolve(workspacePath), absolutePath)) fail();

  const [realWorkspacePath, realFilePath] = await Promise.all([realpath(workspacePath), realpath(absolutePath)]);
  if (!isWithinDirectory(realWorkspacePath, realFilePath)) fail();
  signal.throwIfAborted();

  const fileStat = await stat(realFilePath);
  if (!fileStat.isFile()) fail();
  const noFollow = fsConstants.O_NOFOLLOW ?? 0;
  const nonBlocking = fsConstants.O_NONBLOCK ?? 0;
  const handle = await open(realFilePath, fsConstants.O_RDONLY | noFollow | nonBlocking);
  let closePromise: Promise<void> | undefined;
  const closeHandle = () => (closePromise ??= handle.close());
  const closeOnAbort = () => {
    void closeHandle().catch(() => undefined);
  };
  signal.addEventListener("abort", closeOnAbort, { once: true });

  try {
    const stat = await handle.stat();
    if (!stat.isFile() || !Number.isSafeInteger(stat.size)) {
      fail();
    }
    if (stat.size > DOCUMENT_ATTACHMENT_MAX_INPUT_BYTES) fail("too-large");

    const chunks: Buffer[] = [];
    let totalBytes = 0;
    while (totalBytes <= DOCUMENT_ATTACHMENT_MAX_INPUT_BYTES) {
      signal.throwIfAborted();
      const buffer = Buffer.allocUnsafe(
        Math.min(READ_CHUNK_BYTES, DOCUMENT_ATTACHMENT_MAX_INPUT_BYTES + 1 - totalBytes),
      );
      const { bytesRead } = await handle.read(buffer, 0, buffer.length, totalBytes);
      if (bytesRead === 0) break;
      totalBytes += bytesRead;
      if (totalBytes > DOCUMENT_ATTACHMENT_MAX_INPUT_BYTES) fail("too-large");
      chunks.push(buffer.subarray(0, bytesRead));
    }
    signal.throwIfAborted();
    return Buffer.concat(chunks, totalBytes);
  } finally {
    signal.removeEventListener("abort", closeOnAbort);
    await closeHandle();
  }
}

function requireTextWithinLimit(text: string): string {
  if (text.length > DOCUMENT_ATTACHMENT_MAX_TEXT_CHARS) fail("too-long");
  const trimmed = text.trim();
  if (!trimmed) fail("no-text");
  return trimmed;
}

async function extractAttachment(workspacePath: string, filePath: string, signal: AbortSignal): Promise<string> {
  const extension = path.extname(filePath).toLowerCase();
  if (extension !== ".pdf" && extension !== ".docx") fail();
  const bytes = await readBoundedAttachment(workspacePath, filePath, signal);
  signal.throwIfAborted();
  if (extension === ".pdf") {
    const { extractPdfText } = await import("./document-attachment-pdf.js");
    return extractPdfText(bytes, signal, requireTextWithinLimit);
  }
  const { extractDocxText } = await import("./document-attachment-docx.js");
  return extractDocxText(bytes, signal, requireTextWithinLimit);
}

/** Reads only workspace-contained documents and returns bounded text without retaining parser errors or paths. */
export const extractDocumentAttachmentText: DocumentAttachmentTextExtractor = async (workspacePath, filePath) => {
  if (extractionInFlight) fail();
  extractionInFlight = true;

  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const operation = extractAttachment(workspacePath, filePath, controller.signal);
  const observedOperation = operation.then(
    (text) => {
      extractionInFlight = false;
      return text;
    },
    (error: unknown) => {
      extractionInFlight = false;
      if (getAttachmentReadFailureReason(error)) throw error;
      fail();
    },
  );
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new DocumentAttachmentExtractionError("timeout"));
    }, DOCUMENT_ATTACHMENT_EXTRACTION_TIMEOUT_MS);
  });

  try {
    return await Promise.race([observedOperation, timeout]);
  } catch (error) {
    if (getAttachmentReadFailureReason(error)) throw error;
    fail();
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
};
