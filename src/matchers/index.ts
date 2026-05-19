import type { TemplateOption } from "../config";
import { JWTMatcher } from "./JWTMatcher";
import type { TemplateMatcher } from "./types";

const MATCHERS: Record<string, TemplateMatcher> = {
  JWTMatcher,
};

export function findMatchingTemplate(
  input: string,
  templates: TemplateOption[],
) {
  return templates.find((templateOption, index) => {
    if (!templateOption.matcherType || !templateOption.matcher) {
      console.log(
        `[auto-template-apply] Template ${index + 1} has no complete matcher config; skipping`,
      );
      return false;
    }

    const matcher = MATCHERS[templateOption.matcherType];

    if (!matcher) {
      console.log(
        `[auto-template-apply] Template ${index + 1} uses unknown matcherType "${templateOption.matcherType}"; skipping`,
      );
      return false;
    }

    const matched = matcher.matches(input, templateOption.matcher);

    console.log(
      `[auto-template-apply] Template ${index + 1} ${matched ? "matched" : "did not match"} with ${templateOption.matcherType} matcher "${templateOption.matcher}"`,
    );

    return matched;
  });
}
