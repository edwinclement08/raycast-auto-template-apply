import {
  Action,
  ActionPanel,
  Clipboard,
  Detail,
  environment,
  Icon,
  showHUD,
  showToast,
  Toast,
} from "@raycast/api";
import { useEffect, useState } from "react";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

interface Config {
  template: string;
  trimClipboardText: boolean;
}

const CONFIG_FILE_NAME = "config.json";
const CONFIG_PATH = path.join(environment.supportPath, CONFIG_FILE_NAME);
const DEFAULT_CONFIG: Config = {
  template: "{{clipboard}}",
  trimClipboardText: true,
};

async function ensureConfigFile() {
  await mkdir(environment.supportPath, { recursive: true });

  try {
    await readFile(CONFIG_PATH, "utf8");
    return false;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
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

async function readConfig() {
  await ensureConfigFile();

  const configText = await readFile(CONFIG_PATH, "utf8");
  const config = JSON.parse(configText) as Partial<Config>;

  return {
    ...DEFAULT_CONFIG,
    ...config,
  };
}

async function applyTemplate() {
  const config = await readConfig();

  try {
    const clipboardText = await Clipboard.readText();

    if (!clipboardText) {
      await showToast({
        style: Toast.Style.Failure,
        title: "No text in clipboard",
      });
      return;
    }

    const input = config.trimClipboardText
      ? clipboardText.trim()
      : clipboardText;
    const template = config.template?.length
      ? config.template
      : DEFAULT_CONFIG.template;
    const result = template.includes("{{clipboard}}")
      ? template.replaceAll("{{clipboard}}", input)
      : `${template}${input}`;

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

export default function Command() {
  const [isLoading, setIsLoading] = useState(true);
  const [configCreated, setConfigCreated] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    async function setupConfig() {
      try {
        const created = await ensureConfigFile();
        setConfigCreated(created);
      } catch (setupError) {
        setError(
          setupError instanceof Error ? setupError.message : String(setupError),
        );
      } finally {
        setIsLoading(false);
      }
    }

    setupConfig();
  }, []);

  if (error) {
    return (
      <Detail
        markdown={`# Failed to prepare config\n\n${error}`}
        actions={
          <ActionPanel>
            <Action.Open
              title="Open Config Folder"
              target={environment.supportPath}
              icon={Icon.Folder}
            />
          </ActionPanel>
        }
      />
    );
  }

  return (
    <Detail
      isLoading={isLoading}
      markdown={`# Auto Template Apply\n\nConfig file:\n\n\`${CONFIG_PATH}\`\n\n${
        configCreated
          ? "A default config file was created."
          : "Using the existing config file."
      }`}
      actions={
        <ActionPanel>
          <Action
            title="Apply Template to Clipboard"
            icon={Icon.Clipboard}
            onAction={applyTemplate}
          />
          <Action.OpenWith
            title="Open Config File in Editor"
            path={CONFIG_PATH}
            icon={Icon.Pencil}
          />
          <Action.Open
            title="Open Config Folder"
            target={environment.supportPath}
            icon={Icon.Folder}
          />
          <Action.CopyToClipboard
            title="Copy Config Path"
            content={CONFIG_PATH}
          />
        </ActionPanel>
      }
    />
  );
}
