import { environment } from "@raycast/api";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export interface TemplateOption {
  template: string;
  trimClipboardText: boolean;
  preprocess?: string;
  matcherType?: string;
  matcher?: string;
}

export interface Config {
  templates: TemplateOption[];
}

const CONFIG_FILE_NAME = "config.json";

export const CONFIG_PATH = path.join(environment.supportPath, CONFIG_FILE_NAME);
export const CONFIG_FOLDER_PATH = environment.supportPath;
export const DEFAULT_CONFIG: Config = {
  templates: [
    {
      template: "{{clipboard}}",
      trimClipboardText: true,
    },
  ],
};

export async function ensureConfigFile() {
  await mkdir(CONFIG_FOLDER_PATH, { recursive: true });

  try {
    await readFile(CONFIG_PATH, "utf8");
    return false;
  } catch (error) {
    if (isFileNotFoundError(error)) {
      await writeFile(
        CONFIG_PATH,
        `${JSON.stringify(DEFAULT_CONFIG, null, 2)}\n`,
        "utf8",
      );
      return true;
    }

    throw error;
  }
}

export async function readConfig() {
  await ensureConfigFile();

  const configText = await readFile(CONFIG_PATH, "utf8");
  const config = JSON.parse(configText) as Partial<Config>;

  return normalizeConfig(config);
}

function normalizeConfig(config: Partial<Config> & Partial<TemplateOption>) {
  if (Array.isArray(config.templates)) {
    return {
      templates: config.templates.length
        ? config.templates.map(normalizeTemplateOption)
        : DEFAULT_CONFIG.templates,
    };
  }

  if (typeof config.template === "string") {
    return {
      templates: [
        normalizeTemplateOption({
          template: config.template,
          trimClipboardText: config.trimClipboardText,
        }),
      ],
    };
  }

  return DEFAULT_CONFIG;
}

function normalizeTemplateOption(
  templateOption: Partial<TemplateOption>,
): TemplateOption {
  const normalizedTemplateOption: TemplateOption = {
    template: templateOption.template?.length
      ? templateOption.template
      : DEFAULT_CONFIG.templates[0].template,
    trimClipboardText:
      templateOption.trimClipboardText ??
      DEFAULT_CONFIG.templates[0].trimClipboardText,
  };

  if (templateOption.matcherType?.length) {
    normalizedTemplateOption.matcherType = templateOption.matcherType;
  }

  if (templateOption.matcher?.length) {
    normalizedTemplateOption.matcher = templateOption.matcher;
  }

  if (templateOption.preprocess?.length) {
    normalizedTemplateOption.preprocess = templateOption.preprocess;
  }

  return normalizedTemplateOption;
}

function isFileNotFoundError(error: unknown) {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
}
