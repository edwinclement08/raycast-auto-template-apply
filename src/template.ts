import { DEFAULT_CONFIG, type Config } from "./config";

const CLIPBOARD_TOKEN = "{{clipboard}}";

export function applyTemplateToText(clipboardText: string, config: Config) {
  const input = config.trimClipboardText ? clipboardText.trim() : clipboardText;
  const template = config.template?.length
    ? config.template
    : DEFAULT_CONFIG.template;

  return template.includes(CLIPBOARD_TOKEN)
    ? template.replaceAll(CLIPBOARD_TOKEN, input)
    : `${template}${input}`;
}
