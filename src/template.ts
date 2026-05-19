import { DEFAULT_CONFIG, type TemplateOption } from "./config";

const CLIPBOARD_TOKEN = "{{clipboard}}";

export function applyTemplateToText(
  clipboardText: string,
  templateOption: TemplateOption,
) {
  const input = templateOption.trimClipboardText
    ? clipboardText.trim()
    : clipboardText;
  const template = templateOption.template?.length
    ? templateOption.template
    : DEFAULT_CONFIG.templates[0].template;

  return template.includes(CLIPBOARD_TOKEN)
    ? template.replaceAll(CLIPBOARD_TOKEN, input)
    : `${template}${input}`;
}
