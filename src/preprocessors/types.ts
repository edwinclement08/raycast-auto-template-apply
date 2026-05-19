export interface TemplatePreprocessor {
  process(input: string, args: string): Promise<string> | string;
}
