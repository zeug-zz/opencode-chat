import {
  DOCUMENT_ATTACHMENT_MAX_INPUT_BYTES,
  DocumentAttachmentExtractionError,
  getAttachmentReadFailureReason,
} from "./document-attachment-policy";

type TextLimiter = (text: string) => string;

const ZIP_EOCD_SIGNATURE = 0x06054b50;
const ZIP_CENTRAL_DIRECTORY_SIGNATURE = 0x02014b50;
const ZIP_EOCD_MIN_BYTES = 22;
const ZIP_MAX_COMMENT_BYTES = 65_535;
const ZIP_CENTRAL_HEADER_BYTES = 46;

function assertDocxExpansionWithinLimit(bytes: Buffer): void {
  const searchStart = Math.max(0, bytes.length - ZIP_EOCD_MIN_BYTES - ZIP_MAX_COMMENT_BYTES);
  let endRecordOffset = -1;
  for (let offset = bytes.length - ZIP_EOCD_MIN_BYTES; offset >= searchStart; offset -= 1) {
    if (
      bytes.readUInt32LE(offset) === ZIP_EOCD_SIGNATURE &&
      offset + ZIP_EOCD_MIN_BYTES + bytes.readUInt16LE(offset + 20) === bytes.length
    ) {
      endRecordOffset = offset;
      break;
    }
  }
  if (endRecordOffset < 0) throw new DocumentAttachmentExtractionError("cannot-read");

  const diskNumber = bytes.readUInt16LE(endRecordOffset + 4);
  const centralDirectoryDisk = bytes.readUInt16LE(endRecordOffset + 6);
  const entriesOnDisk = bytes.readUInt16LE(endRecordOffset + 8);
  const totalEntries = bytes.readUInt16LE(endRecordOffset + 10);
  const centralDirectorySize = bytes.readUInt32LE(endRecordOffset + 12);
  const centralDirectoryOffset = bytes.readUInt32LE(endRecordOffset + 16);
  const centralDirectoryEnd = centralDirectoryOffset + centralDirectorySize;
  if (
    diskNumber !== 0 ||
    centralDirectoryDisk !== 0 ||
    entriesOnDisk !== totalEntries ||
    totalEntries === 0xffff ||
    centralDirectorySize === 0xffffffff ||
    centralDirectoryOffset === 0xffffffff ||
    centralDirectoryEnd !== endRecordOffset
  ) {
    throw new DocumentAttachmentExtractionError("cannot-read");
  }

  let offset = centralDirectoryOffset;
  let expandedBytes = 0;
  for (let entry = 0; entry < totalEntries; entry += 1) {
    if (offset + ZIP_CENTRAL_HEADER_BYTES > centralDirectoryEnd) {
      throw new DocumentAttachmentExtractionError("cannot-read");
    }
    if (bytes.readUInt32LE(offset) !== ZIP_CENTRAL_DIRECTORY_SIGNATURE) {
      throw new DocumentAttachmentExtractionError("cannot-read");
    }

    const flags = bytes.readUInt16LE(offset + 8);
    const compressedBytes = bytes.readUInt32LE(offset + 20);
    const uncompressedBytes = bytes.readUInt32LE(offset + 24);
    const fileNameBytes = bytes.readUInt16LE(offset + 28);
    const extraBytes = bytes.readUInt16LE(offset + 30);
    const commentBytes = bytes.readUInt16LE(offset + 32);
    const diskStart = bytes.readUInt16LE(offset + 34);
    const localHeaderOffset = bytes.readUInt32LE(offset + 42);
    const nextOffset = offset + ZIP_CENTRAL_HEADER_BYTES + fileNameBytes + extraBytes + commentBytes;
    if (
      diskStart !== 0 ||
      (flags & 0x1) !== 0 ||
      compressedBytes === 0xffffffff ||
      uncompressedBytes === 0xffffffff ||
      localHeaderOffset === 0xffffffff ||
      nextOffset > centralDirectoryEnd
    ) {
      throw new DocumentAttachmentExtractionError("cannot-read");
    }

    expandedBytes += uncompressedBytes;
    if (expandedBytes > DOCUMENT_ATTACHMENT_MAX_INPUT_BYTES) {
      throw new DocumentAttachmentExtractionError("too-large");
    }
    offset = nextOffset;
  }
  if (offset !== centralDirectoryEnd) throw new DocumentAttachmentExtractionError("cannot-read");
}

export async function extractDocxText(bytes: Buffer, signal: AbortSignal, requireTextWithinLimit: TextLimiter) {
  try {
    assertDocxExpansionWithinLimit(bytes);
    const mammoth = await import("mammoth");
    signal.throwIfAborted();
    const result = await mammoth.default.extractRawText({ buffer: bytes });
    signal.throwIfAborted();
    if (result.messages.some((message) => message.type === "error")) {
      throw new DocumentAttachmentExtractionError("cannot-read");
    }
    return requireTextWithinLimit(result.value);
  } catch (error) {
    if (getAttachmentReadFailureReason(error)) throw error;
    throw new DocumentAttachmentExtractionError("cannot-read");
  }
}
