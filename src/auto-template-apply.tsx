import { Action, ActionPanel, Detail, Icon } from "@raycast/api";
import { useEffect, useState } from "react";
import { applyTemplateFromClipboard } from "./actions/apply-template";
import { CONFIG_FOLDER_PATH, CONFIG_PATH, ensureConfigFile } from "./config";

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
              target={CONFIG_FOLDER_PATH}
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
      }\n\nOpen the action panel and choose **Open Config File** to edit it.`}
      actions={
        <ActionPanel>
          <Action
            title="Apply Template to Clipboard"
            icon={Icon.Clipboard}
            onAction={applyTemplateFromClipboard}
          />
          <Action.Open
            title="Open Config File"
            target={CONFIG_PATH}
            icon={Icon.Pencil}
          />
          <Action.Open
            title="Open Config Folder"
            target={CONFIG_FOLDER_PATH}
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
