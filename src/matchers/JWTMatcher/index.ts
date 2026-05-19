import { Buffer } from "node:buffer";
import type { TemplateMatcher } from "../types";

export const JWTMatcher: TemplateMatcher = {
  matches(input, matcher) {
    const claims = decodeJwtClaims(input);

    if (!claims) {
      return false;
    }

    const claimPaths = matcher
      .split(",")
      .map((claimPath) => claimPath.trim())
      .filter(Boolean);

    if (!claimPaths.length) {
      return false;
    }

    return claimPaths.every((claimPath) => hasClaimPath(claims, claimPath));
  },
};

function decodeJwtClaims(input: string) {
  const trimmed = input.trim();

  // JWT is exactly 3 parts separated by dots, containing only base64url characters
  if (!/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]*$/.test(trimmed)) {
    return;
  }

  const parts = trimmed.split(".");

  try {
    const payload = JSON.parse(decodeBase64Url(parts[1])) as unknown;
    return isRecord(payload) ? payload : undefined;
  } catch {
    return;
  }
}

function decodeBase64Url(value: string) {
  const base64 = value.replaceAll("-", "+").replaceAll("_", "/");
  const paddedBase64 = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");

  return Buffer.from(paddedBase64, "base64").toString("utf8");
}

function hasClaimPath(claims: Record<string, unknown>, claimPath: string) {
  const pathParts = claimPath.split(".").filter(Boolean);
  let currentValue: unknown = claims;

  if (!pathParts.length) {
    return false;
  }

  for (const [index, pathPart] of pathParts.entries()) {
    if (!isRecord(currentValue) || !hasOwn(currentValue, pathPart)) {
      return false;
    }

    currentValue = currentValue[pathPart];

    if (Array.isArray(currentValue) && index < pathParts.length - 1) {
      return false;
    }
  }

  return true;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasOwn(value: Record<string, unknown>, key: string) {
  return Object.prototype.hasOwnProperty.call(value, key);
}
