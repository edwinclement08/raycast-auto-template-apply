import { Clipboard, showHUD, showToast, Toast } from "@raycast/api";
import type { Config, TemplateOption } from "../config";
import { findMatchingTemplate } from "../matchers";
import { applyTemplateToText, resolveTemplateInputContext } from "../template";

export async function applyTemplateFromClipboard(
  templateOption: TemplateOption,
) {
  try {
    const clipboardText = await Clipboard.readText();

    if (!clipboardText) {
      await showToast({
        style: Toast.Style.Failure,
        title: "No text in clipboard",
      });
      return;
    }

    const input = await resolveTemplateInputContext(
      clipboardText,
      templateOption,
    );
    const result = applyTemplateToText(input, templateOption);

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

export async function applyFirstMatchingTemplateFromClipboard(config: Config) {
  try {
    const clipboardText = await Clipboard.readText();

    if (!clipboardText) {
      console.log("[auto-template-apply] No clipboard text for matching");
      return false;
    }

    console.log(
      `[auto-template-apply] Checking ${config.templates.length} templates for matcher matches`,
    );

    const matchingTemplate = await findMatchingTemplate(
      clipboardText,
      config.templates,
    );

    if (!matchingTemplate) {
      console.log("[auto-template-apply] No matching template found");
      return false;
    }

    console.log(
      `[auto-template-apply] Automatically applying matched template: ${matchingTemplate.templateOption.template}`,
    );

    const result = applyTemplateToText(
      matchingTemplate.input,
      matchingTemplate.templateOption,
    );

    await Clipboard.copy(result);
    await showHUD("Matched template automatically applied");
    return true;
  } catch (error) {
    console.error(error);
    await showToast({
      style: Toast.Style.Failure,
      title: "Failed to auto apply template",
      message: error instanceof Error ? error.message : String(error),
    });
    return false;
  }
}
