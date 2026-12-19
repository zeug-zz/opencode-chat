import {
  DOCUMENT_ATTACHMENT_MAX_TEXT_CHARS,
  DocumentAttachmentExtractionError,
  getAttachmentReadFailureReason,
} from "./document-attachment-policy";

type TextLimiter = (text: string) => string;

export async function extractPdfText(bytes: Buffer, signal: AbortSignal, requireTextWithinLimit: TextLimiter) {
  const { extractText, getDocumentProxy } = await import("unpdf");
  signal.throwIfAborted();
  let document: Awaited<ReturnType<typeof getDocumentProxy>> | undefined;
  try {
    document = await getDocumentProxy(bytes);
    let destroyPromise: Promise<void> | undefined;
    const destroyDocument = () => {
      if (!document) return Promise.resolve();
      if (destroyPromise) return destroyPromise;
      destroyPromise = document.loadingTask.destroy();
      return destroyPromise;
    };
    const destroyOnAbort = () => {
      void destroyDocument().catch(() => undefined);
    };
    signal.addEventListener("abort", destroyOnAbort, { once: true });

    try {
      if (!Number.isSafeInteger(document.numPages) || document.numPages < 1) {
        throw new DocumentAttachmentExtractionError("cannot-read");
      }
      const pages: string[] = [];
      let textLength = 0;
      for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
        signal.throwIfAborted();
        const result = await extractText(document, { pages: [pageNumber], mergePages: true });
        if (typeof result.text !== "string") throw new DocumentAttachmentExtractionError("cannot-read");
        textLength += (pages.length > 0 ? 2 : 0) + result.text.length;
        if (textLength > DOCUMENT_ATTACHMENT_MAX_TEXT_CHARS) {
          throw new DocumentAttachmentExtractionError("too-long");
        }
        pages.push(result.text);
      }
      signal.throwIfAborted();
      return requireTextWithinLimit(pages.join("\n\n"));
    } finally {
      signal.removeEventListener("abort", destroyOnAbort);
      await destroyDocument();
    }
  } catch (error) {
    if (getAttachmentReadFailureReason(error)) throw error;
    throw new DocumentAttachmentExtractionError("cannot-read");
  }
}
