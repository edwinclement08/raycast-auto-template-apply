# Auto Template Apply (Raycast Extension)

A Raycast extension that applies a reusable template to clipboard text and copies the result back to the clipboard.

## Features

- Creates a `config.json` file in Raycast's default extension support directory on first launch.
- Applies one of multiple configurable text templates from that config file.
- Uses `{{clipboard}}` for clipboard text and `{{processed}}` for preprocessed text.
- Optionally trims clipboard text before applying the template.
- Optionally preprocesses clipboard text before matching and template application.
- Can automatically apply the first matching template when the clipboard matches a configured matcher.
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
  "templates": [
    {
      "template": "{{clipboard}}",
      "trimClipboardText": true
    }
  ]
}
```

Add more entries to `templates` to create more options. Use the **Open Config File** action from Raycast to edit it.

Matcher example:

```json
{
  "templates": [
    {
      "template": "JWT: {{clipboard}}",
      "trimClipboardText": true,
      "matcherType": "JWTMatcher",
      "matcher": "sub,user.email"
    }
  ]
}
```

`JWTMatcher` matches a valid three-part JWT when all comma-delimited claim paths are present. Dot paths are supported for direct object nesting, such as `user.email`; array traversal is not supported. If multiple templates match, the first one in config order is applied.

Preprocess example:

```json
{
  "templates": [
    {
      "template": "https://venture-catalysts.fireai.in/api/auth/sso/login?token={{processed}}",
      "trimClipboardText": true,
      "preprocess": "JSON(.access_token)",
      "matcherType": "JWTMatcher",
      "matcher": "email,exp,is_active,metadata,session_id,sub,type,user_id"
    }
  ]
}
```

`preprocess` runs after optional trimming and before matching/template replacement. Matchers receive the processed value. In templates, `{{clipboard}}` inserts the trim-adjusted clipboard text and `{{processed}}` inserts the preprocessed value. If neither token is present, the processed value is appended. `JSON(...)` uses the system `jq` executable, so `jq` must be installed and available to Raycast. Preprocessors can be chained with `|`, such as `JSON(.access_token) | split(".",1)`. `split` uses a zero-based part index.

## Installation

### Local install (no dev server required)

1. Ensure you have Raycast installed.
2. Open your terminal in this project directory.
3. Install dependencies: `npm install`.
4. Build the extension: `npm run build`.
5. In Raycast, open **Settings → Extensions**, click **+**, and select the project folder.
6. Run **Auto Template Apply** from Raycast.

### Development mode (hot reload)

1. Ensure you have Raycast installed.
2. Open your terminal in this project directory.
3. Install dependencies: `npm install`.
4. Start development mode: `npm run dev`.
5. Run **Auto Template Apply** from Raycast.
