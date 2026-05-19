import type { TemplatePreprocessor } from "../types";

export const splitPreprocessor: TemplatePreprocessor = {
  process(input, args) {
    const [delimiterValue, indexValue] = parseArguments(args);
    const delimiter = parseStringArgument(delimiterValue, "delimiter");
    const index = parseIndexArgument(indexValue);
    const parts = input.split(delimiter);
    const part = parts[index];

    if (part === undefined) {
      throw new Error(`split preprocessor has no value at index ${index}`);
    }

    return part;
  },
};

function parseArguments(args: string) {
  const parsedArgs = splitArguments(args);

  if (parsedArgs.length !== 2) {
    throw new Error(
      "split preprocessor requires delimiter and index arguments",
    );
  }

  return parsedArgs;
}

function splitArguments(args: string) {
  const values: string[] = [];
  let currentValue = "";
  let quote: string | undefined;
  let escaped = false;

  for (const char of args) {
    if (escaped) {
      currentValue += char;
      escaped = false;
      continue;
    }

    if (char === "\\") {
      currentValue += char;
      escaped = true;
      continue;
    }

    if (quote) {
      currentValue += char;

      if (char === quote) {
        quote = undefined;
      }

      continue;
    }

    if (char === '"' || char === "'") {
      currentValue += char;
      quote = char;
      continue;
    }

    if (char === ",") {
      values.push(currentValue.trim());
      currentValue = "";
      continue;
    }

    currentValue += char;
  }

  if (quote) {
    throw new Error("split preprocessor has an unterminated quoted argument");
  }

  values.push(currentValue.trim());

  return values;
}

function parseStringArgument(value: string | undefined, label: string) {
  if (!value) {
    throw new Error(`split preprocessor requires a ${label}`);
  }

  try {
    const parsedValue = JSON.parse(value) as unknown;

    if (typeof parsedValue === "string") {
      return parsedValue;
    }
  } catch {
    // Fall through to single-quoted string handling.
  }

  if (value.startsWith("'") && value.endsWith("'")) {
    return value.slice(1, -1);
  }

  throw new Error(`split preprocessor ${label} must be a quoted string`);
}

function parseIndexArgument(value: string | undefined) {
  if (!value) {
    throw new Error("split preprocessor requires an index");
  }

  const index = Number(value);

  if (!Number.isInteger(index) || index < 0) {
    throw new Error("split preprocessor index must be a non-negative integer");
  }

  return index;
}
