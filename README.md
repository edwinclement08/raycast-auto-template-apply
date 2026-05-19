# Auto Template Apply (Raycast Extension)

A Raycast extension that applies a reusable template to clipboard text and copies the result back to the clipboard.

## Features

- Creates a `config.json` file in Raycast's default extension support directory on first launch.
- Applies a configurable text template from that config file.
- Uses `{{clipboard}}` as the insertion token for clipboard text.
- Optionally trims clipboard text before applying the template.
- Provides actions to apply the template, open the config file in an editor, open the config folder, and copy the config path.
- Confirms completion with a HUD message.

## Configuration

The extension keeps its user-editable config at:

```text
<Raycast environment.supportPath>/config.json
```

Raycast provides the exact support path at runtime, and the command shows the full path when opened.

Default config:

```json
{
  "template": "{{clipboard}}",
  "trimClipboardText": true
}
```

Use the **Open Config File in Editor** action from Raycast to edit it.

## Installation

1. Ensure you have Raycast installed.
2. Open your terminal in this project directory.
3. Install dependencies: `npm install`.
4. Start development mode: `npm run dev`.
5. Run **Auto Template Apply** from Raycast.
