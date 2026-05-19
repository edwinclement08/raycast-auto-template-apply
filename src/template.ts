import { DEFAULT_CONFIG, type TemplateOption } from "./config";
import { preprocessText } from "./preprocessors";

const CLIPBOARD_TOKEN = "{{clipboard}}";
const PROCESSED_TOKEN = "{{processed}}";

export interface TemplateInput {
  clipboard: string;
  processed: string;
}

export async function resolveTemplateInputContext(
  clipboardText: string,
  templateOption: TemplateOption,
) {
  const trimmed = templateOption.trimClipboardText ? clipboardText.trim() : clipboardText;
  const clipboard = trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length > 1
    ? trimmed.slice(1, -1)
    : trimmed;

  if (!templateOption.preprocess) {
    return {
      clipboard,
      processed: clipboard,
    };
  }

  return {
    clipboard,
    processed: await preprocessText(clipboard, templateOption.preprocess),
  };
}

export function applyTemplateToText(
  input: TemplateInput,
  templateOption: TemplateOption,
) {
  const template = templateOption.template?.length
    ? templateOption.template
    : DEFAULT_CONFIG.templates[0].template;

  if (
    template.includes(CLIPBOARD_TOKEN) ||
    template.includes(PROCESSED_TOKEN)
  ) {
    return template
      .replaceAll(CLIPBOARD_TOKEN, input.clipboard)
      .replaceAll(PROCESSED_TOKEN, input.processed);
  }

  return `${template}${input.processed}`;
}
