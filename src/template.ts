import { DEFAULT_CONFIG, type TemplateOption } from "./config";
import { preprocessText } from "./preprocessors";

const CLIPBOARD_TOKEN = "{{clipboard}}";

export async function resolveTemplateInput(
  clipboardText: string,
  templateOption: TemplateOption,
) {
  const input = templateOption.trimClipboardText
    ? clipboardText.trim()
    : clipboardText;

  if (!templateOption.preprocess) {
    return input;
  }

  return preprocessText(input, templateOption.preprocess);
}

export function applyTemplateToText(
  input: string,
  templateOption: TemplateOption,
) {
  const template = templateOption.template?.length
    ? templateOption.template
    : DEFAULT_CONFIG.templates[0].template;

  return template.includes(CLIPBOARD_TOKEN)
    ? template.replaceAll(CLIPBOARD_TOKEN, input)
    : `${template}${input}`;
}
