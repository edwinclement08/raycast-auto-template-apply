import { spawn } from "node:child_process";
import type { TemplatePreprocessor } from "../types";

export const JSONPreprocessor: TemplatePreprocessor = {
  async process(input, args) {
    const expression = args.trim();

    if (!expression) {
      throw new Error("JSON preprocessor requires a jq expression");
    }

    return runJq(input, expression);
  },
};

function runJq(input: string, expression: string) {
  return new Promise<string>((resolve, reject) => {
    const child = spawn("jq", ["-r", expression], {
      stdio: ["pipe", "pipe", "pipe"],
    });
    const stdoutChunks: string[] = [];
    const stderrChunks: string[] = [];

    child.stdout.on("data", (chunk: Buffer) => {
      stdoutChunks.push(chunk.toString("utf8"));
    });

    child.stderr.on("data", (chunk: Buffer) => {
      stderrChunks.push(chunk.toString("utf8"));
    });

    child.on("error", (error) => {
      reject(
        new Error(
          error.message.includes("ENOENT")
            ? "jq executable was not found"
            : error.message,
        ),
      );
    });

    child.on("close", (code) => {
      const stdout = stdoutChunks.join("");
      const stderr = stderrChunks.join("").trim();
      const output = normalizeJqOutput(
        stdout.endsWith("\n") ? stdout.slice(0, -1) : stdout,
      );

      if (code !== 0) {
        reject(new Error(stderr || `jq exited with status ${code}`));
        return;
      }

      if (!output || output === "null") {
        reject(new Error("JSON preprocessor produced no output"));
        return;
      }

      resolve(output);
    });

    child.stdin.end(input);
  });
}

function normalizeJqOutput(output: string) {
  if (!isQuotedJsonString(output)) {
    return output;
  }

  try {
    const parsedOutput = JSON.parse(output) as unknown;

    if (typeof parsedOutput === "string") {
      return parsedOutput;
    }
  } catch {
    return output;
  }

  return output;
}

function isQuotedJsonString(output: string) {
  return output.startsWith('"') && output.endsWith('"');
}
