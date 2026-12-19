# Spec Delta

## MODIFIED Requirements

### Requirement: Attachment and security boundaries remain unchanged

This capability MUST preserve the existing `FileAttachment` type, UI-host
protocol messages, workspace path semantics, sandbox policy, permissions, and
persistence behavior. The agent MUST retain native attachment mapping when the
selected model supports the file type and MUST use the existing host send path
with extracted text when native input is unsupported. It MUST NOT couple to
Office Viewer or any specific custom-editor provider, expose arbitrary webview
content, or attach a custom tab whose file identity cannot be trusted.

#### Scenario: Send payload remains unchanged

- **WHEN** a user selects a custom-editor-backed Markdown file and sends a
  message
- **THEN** the webview MUST send the existing `files` array containing
  `{ filePath: "docs/guide.md", fileName: "guide.md" }`
- **AND** the host and agent MUST forward the same attachment shape to the
  existing send path
- **AND** no core protocol or SDK attachment contract change MUST be needed

#### Scenario: Non-file custom data never crosses the attachment boundary

- **WHEN** a custom tab has only webview state, an `untitled` URI, or another
  non-file resource
- **THEN** no attachment MUST be emitted for that tab by either picker or
  quick-add
- **AND** no sandbox or permission exception MUST be introduced

## ADDED Requirements

### Requirement: Unsupported native document input uses extracted text
For PDF and DOCX attachments, the host SHALL use native file input only when the selected model advertises support for that file type. Otherwise it SHALL provide bounded extracted text with the file name, while preserving the existing attachment selection and workspace access boundaries.

#### Scenario: Model supports the attached document type
- **WHEN** a selected model advertises native support for an attached PDF or DOCX
- **THEN** the existing native file attachment representation SHALL be sent

#### Scenario: Model does not support the attached document type
- **WHEN** a selected model does not advertise native support for an attached PDF or DOCX
- **THEN** the host SHALL extract bounded text and send it as a text attachment with a file-name header
- **AND** Markdown and plain-text attachment behavior SHALL remain unchanged

#### Scenario: Scanned PDF has no extractable text
- **WHEN** a PDF has no extractable text for a model that cannot accept native PDF input
- **THEN** the UI SHALL show a clear cannot-read message and SHALL NOT send the unreadable PDF
- **AND** the system SHALL NOT attempt OCR

#### Scenario: Extraction fails or exceeds its bounds
- **WHEN** document extraction fails or exceeds its configured input or output bound
- **THEN** the UI SHALL report that the attachment cannot be read
- **AND** the system SHALL NOT send the unreadable document as a native attachment to an unsupported model
