import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { renderApp, sendExtMessage } from "../helpers";

describe("attachment read failures", () => {
  it.each([
    ["en", "no extractable text"],
    ["ja", "抽出可能なテキスト"],
    ["zh-cn", "未找到可提取的文本"],
    ["ko", "추출할 수 있는 텍스트"],
    ["zh-tw", "找不到可擷取的文字"],
    ["es", "no se encontró texto extraíble"],
    ["pt-br", "nenhum texto extraível foi encontrado"],
    ["ru", "не найден извлекаемый текст"],
  ])("shows the localized reason and filename for %s", async (language, localizedReason) => {
    renderApp();
    await sendExtMessage({ type: "locale", vscodeLanguage: language });
    await sendExtMessage({
      type: "attachmentReadFailed",
      fileName: "scan.pdf",
      reason: "no-text",
    });

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent(localizedReason);
    expect(alert).toHaveTextContent("scan.pdf");
    expect(alert).not.toHaveTextContent("private/reports");
    await userEvent.click(within(alert).getByRole("button"));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
