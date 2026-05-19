import { Action, ActionPanel, Detail, Icon, List } from "@raycast/api";
import { useEffect, useState } from "react";
import {
  applyFirstMatchingTemplateFromClipboard,
  applyTemplateFromClipboard,
} from "./actions/apply-template";
import {
  CONFIG_FOLDER_PATH,
  CONFIG_PATH,
  ensureConfigFile,
  readConfig,
  type Config,
  type TemplateOption,
} from "./config";

export default function Command() {
  const [isLoading, setIsLoading] = useState(true);
  const [configCreated, setConfigCreated] = useState(false);
  const [config, setConfig] = useState<Config>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    async function setupConfig() {
      try {
        const created = await ensureConfigFile();
        const loadedConfig = await readConfig();
        await applyFirstMatchingTemplateFromClipboard(loadedConfig);
        setConfigCreated(created);
        setConfig(loadedConfig);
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
    <List
      isLoading={isLoading}
      searchBarPlaceholder="Search templates"
      actions={
        <ActionPanel>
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
    >
      <List.Section
        title={
          configCreated ? "Default Config Created" : "Configured Templates"
        }
        subtitle={CONFIG_PATH}
      >
        {config?.templates.map((templateOption, index) => (
          <TemplateListItem
            key={`${templateOption.template}-${index}`}
            index={index}
            templateOption={templateOption}
          />
        ))}
      </List.Section>
    </List>
  );
}

function TemplateListItem({
  index,
  templateOption,
}: {
  index: number;
  templateOption: TemplateOption;
}) {
  const title = templateOption.template || "{{clipboard}}";
  const subtitle = templateOption.preprocess
    ? `Preprocess: ${templateOption.preprocess}`
    : templateOption.matcherType
      ? `${templateOption.matcherType}${templateOption.matcher ? `: ${templateOption.matcher}` : ""}`
      : templateOption.trimClipboardText
        ? "Trims clipboard text"
        : "Keeps whitespace";

  return (
    <List.Item
      title={title}
      subtitle={subtitle}
      accessories={[{ text: `Template ${index + 1}` }]}
      actions={
        <ActionPanel>
          <Action
            title="Apply Template to Clipboard"
            icon={Icon.Clipboard}
            onAction={() => applyTemplateFromClipboard(templateOption)}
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
