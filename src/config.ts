import { environment } from "@raycast/api";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export interface Config {
  template: string;
  trimClipboardText: boolean;
}

const CONFIG_FILE_NAME = "config.json";

export const CONFIG_PATH = path.join(environment.supportPath, CONFIG_FILE_NAME);
export const CONFIG_FOLDER_PATH = environment.supportPath;
export const DEFAULT_CONFIG: Config = {
  template: "{{clipboard}}",
  trimClipboardText: true,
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

  return {
    ...DEFAULT_CONFIG,
    ...config,
  };
}

function isFileNotFoundError(error: unknown) {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
}
