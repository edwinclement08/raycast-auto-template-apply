import { JSONPreprocessor } from "./JSON";
import { splitPreprocessor } from "./split";
import type { TemplatePreprocessor } from "./types";

const PREPROCESSORS: Record<string, TemplatePreprocessor> = {
  JSON: JSONPreprocessor,
  split: splitPreprocessor,
};

interface PreprocessStep {
  name: string;
  args: string;
}

export async function preprocessText(input: string, preprocess: string) {
  const steps = parsePreprocessPipeline(preprocess);
  let currentInput = input;

  for (const step of steps) {
    const preprocessor = PREPROCESSORS[step.name];

    if (!preprocessor) {
      throw new Error(`Unknown preprocessor "${step.name}"`);
    }

    currentInput = await preprocessor.process(currentInput, step.args);
  }

  return currentInput;
}

function parsePreprocessPipeline(preprocess: string) {
  const expressions = splitPipeline(preprocess);

  if (!expressions.length) {
    throw new Error("preprocess expression is empty");
  }

  return expressions.map(parsePreprocessStep);
}

function splitPipeline(preprocess: string) {
  const expressions: string[] = [];
  let currentExpression = "";
  let quote: string | undefined;
  let escaped = false;
  let depth = 0;

  for (const char of preprocess) {
    if (escaped) {
      currentExpression += char;
      escaped = false;
      continue;
    }

    if (char === "\\") {
      currentExpression += char;
      escaped = true;
      continue;
    }

    if (quote) {
      currentExpression += char;

      if (char === quote) {
        quote = undefined;
      }

      continue;
    }

    if (char === '"' || char === "'") {
      currentExpression += char;
      quote = char;
      continue;
    }

    if (char === "(") {
      currentExpression += char;
      depth += 1;
      continue;
    }

    if (char === ")") {
      currentExpression += char;
      depth -= 1;

      if (depth < 0) {
        throw new Error(
          "preprocess expression has unmatched closing parenthesis",
        );
      }

      continue;
    }

    if (char === "|" && depth === 0) {
      expressions.push(currentExpression.trim());
      currentExpression = "";
      continue;
    }

    currentExpression += char;
  }

  if (quote) {
    throw new Error("preprocess expression has an unterminated quoted string");
  }

  if (depth !== 0) {
    throw new Error("preprocess expression has unmatched opening parenthesis");
  }

  expressions.push(currentExpression.trim());

  return expressions.filter(Boolean);
}

function parsePreprocessStep(expression: string): PreprocessStep {
  const match = expression.match(/^([A-Za-z][A-Za-z0-9_]*)\(([\s\S]*)\)$/);

  if (!match) {
    throw new Error(`Invalid preprocessor expression "${expression}"`);
  }

  return {
    name: match[1],
    args: match[2],
  };
}
