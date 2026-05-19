# Repository Guidelines

## Project Structure & Module Organization

This repository contains a single Raycast extension command. The main command implementation lives in `src/auto-template-apply.tsx` and is registered in `package.json` under `commands`. Raycast type declarations are in `raycast-env.d.ts`. Project configuration is kept at the root in `tsconfig.json`, `eslint.config.js`, `package.json`, and `package-lock.json`.

There is no separate assets directory; the extension icon is referenced as `icon.png` from `package.json`. Runtime user configuration is created by the command as `config.json` inside Raycast's `environment.supportPath`, not in this repository.

## Build, Test, and Development Commands

- `npm install`: install Raycast, TypeScript, and lint dependencies from `package-lock.json`.
- `npm run dev`: start Raycast development mode with `ray develop`.
- `npm run build`: build the extension into `dist` using `ray build -e dist`.
- `npm run lint`: run Raycast's ESLint rules with `ray lint`.

Run commands from the repository root.

## Coding Style & Naming Conventions

Use TypeScript and React function components. Keep command UI code in `.tsx` files under `src/`. Follow the existing style: two-space indentation, double quotes, semicolons, and trailing commas where the formatter/linter expects them. Prefer small typed interfaces, such as `Config`, for persisted data shapes.

Use descriptive camelCase names for functions and variables, PascalCase for React components and TypeScript interfaces, and uppercase snake case for constants such as `CONFIG_PATH` and `DEFAULT_CONFIG`.

## Testing Guidelines

This project does not currently define an automated test suite. Validate changes with `npm run lint`, then run `npm run dev` and test the command in Raycast. For clipboard behavior, verify these cases manually: empty clipboard, default `{{clipboard}}` template, templates without the token, and `trimClipboardText` set to both `true` and `false`.

## Commit & Pull Request Guidelines

This directory does not include local Git history, so no repository-specific commit convention is detectable. Use short, imperative commit messages such as `Add config error state` or `Fix clipboard template fallback`.

Pull requests should describe the user-facing behavior changed, list manual Raycast test cases performed, and include screenshots only when UI output changes. Link related issues when available and call out any changes to the runtime config shape.

## Agent-Specific Instructions

Keep edits narrow. Do not move the Raycast support-path config into the repository. When changing command metadata, update both `package.json` and the command implementation or README if behavior changes.
