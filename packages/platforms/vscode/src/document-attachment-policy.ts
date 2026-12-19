import type { AttachmentReadFailureReason } from "@opencode-chat/core";

export const DOCUMENT_ATTACHMENT_MAX_INPUT_BYTES = 20 * 1024 * 1024;
export const DOCUMENT_ATTACHMENT_MAX_TEXT_CHARS = 500_000;
export const DOCUMENT_ATTACHMENT_EXTRACTION_TIMEOUT_MS = 20_000;

export class DocumentAttachmentExtractionError extends Error {
  readonly code = "SCRIBE_DOCUMENT_ATTACHMENT_EXTRACTION";

  constructor(readonly reason: AttachmentReadFailureReason) {
    super("Attachment text extraction failed.");
    this.name = "DocumentAttachmentExtractionError";
  }
}

function isAttachmentReadFailureReason(value: unknown): value is AttachmentReadFailureReason {
  return (
    value === "cannot-read" ||
    value === "no-text" ||
    value === "too-large" ||
    value === "too-long" ||
    value === "timeout"
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** Recognizes bounded failure codes across separately bundled lazy modules. */
export function getAttachmentReadFailureReason(error: unknown): AttachmentReadFailureReason | undefined {
  if (!isRecord(error) || error.code !== "SCRIBE_DOCUMENT_ATTACHMENT_EXTRACTION") return undefined;
  return isAttachmentReadFailureReason(error.reason) ? error.reason : undefined;
}
