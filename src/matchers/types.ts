export interface TemplateMatcher {
  matches(input: string, matcher: string): boolean;
}
