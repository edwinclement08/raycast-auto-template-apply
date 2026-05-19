import { Clipboard, showHUD, showToast, Toast } from "@raycast/api";
import { readConfig } from "../config";
import { applyTemplateToText } from "../template";

export async function applyTemplateFromClipboard() {
  try {
    const config = await readConfig();
    const clipboardText = await Clipboard.readText();

    if (!clipboardText) {
      await showToast({
        style: Toast.Style.Failure,
        title: "No text in clipboard",
      });
      return;
    }

    const result = applyTemplateToText(clipboardText, config);

    await Clipboard.copy(result);
    await showHUD("Template applied and copied to clipboard");
  } catch (error) {
    console.error(error);
    await showToast({
      style: Toast.Style.Failure,
      title: "Failed to apply template",
      message: error instanceof Error ? error.message : String(error),
    });
  }
}
