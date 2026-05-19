import type { TemplateOption } from "../config";
import { resolveTemplateInputContext, type TemplateInput } from "../template";
import { JWTMatcher } from "./JWTMatcher";
import type { TemplateMatcher } from "./types";

const MATCHERS: Record<string, TemplateMatcher> = {
  JWTMatcher,
};

export interface MatchingTemplateResult {
  templateOption: TemplateOption;
  input: TemplateInput;
}

export async function findMatchingTemplate(
  input: string,
  templates: TemplateOption[],
) {
  for (const [index, templateOption] of templates.entries()) {
    if (!templateOption.matcherType || !templateOption.matcher) {
      console.log(
        `[auto-template-apply] Template ${index + 1} has no complete matcher config; skipping`,
      );
      continue;
    }

    const matcher = MATCHERS[templateOption.matcherType];

    if (!matcher) {
      console.log(
        `[auto-template-apply] Template ${index + 1} uses unknown matcherType "${templateOption.matcherType}"; skipping`,
      );
      continue;
    }

    let templateInput: TemplateInput;

    try {
      templateInput = await resolveTemplateInputContext(input, templateOption);
    } catch (error) {
      console.log(
        `[auto-template-apply] Template ${index + 1} preprocess failed; skipping: ${error instanceof Error ? error.message : String(error)}`,
      );
      continue;
    }

    const matched = matcher.matches(
      templateInput.processed,
      templateOption.matcher,
    );

    console.log(
      `[auto-template-apply] Template ${index + 1} ${matched ? "matched" : "did not match"} with ${templateOption.matcherType} matcher "${templateOption.matcher}"`,
    );

    if (matched) {
      return {
        templateOption,
        input: templateInput,
      };
    }
  }
}
