import { describe, expect, it } from "vitest";
import { normalizeOpenAICompatibleBaseURL } from "../../src/utils/provider-utils";

describe("normalizeOpenAICompatibleBaseURL", () => {
  it.each([
    ["http://localhost:1234", "http://localhost:1234/v1"],
    ["http://localhost:1234/", "http://localhost:1234/v1"],
    ["https://api.example.com/openai", "https://api.example.com/openai/v1"],
    ["https://v1.example.com", "https://v1.example.com/v1"],
  ])("appends /v1 to %s", (input, expected) => {
    expect(normalizeOpenAICompatibleBaseURL(input)).toBe(expected);
  });

  it.each([
    ["http://localhost:1234/v1", "http://localhost:1234/v1"],
    ["http://localhost:1234/v1/", "http://localhost:1234/v1"],
    [
      "https://generativelanguage.googleapis.com/v1beta/openai",
      "https://generativelanguage.googleapis.com/v1beta/openai",
    ],
    [
      " https://generativelanguage.googleapis.com/v1beta/openai/ ",
      "https://generativelanguage.googleapis.com/v1beta/openai",
    ],
    ["https://api.groq.com/openai/v1", "https://api.groq.com/openai/v1"],
    ["https://api.example.com/api/v2", "https://api.example.com/api/v2"],
    ["api.example.com/v1", "api.example.com/v1"],
  ])("keeps %s, which already names a version", (input, expected) => {
    expect(normalizeOpenAICompatibleBaseURL(input)).toBe(expected);
  });

  it("leaves an empty value empty", () => {
    expect(normalizeOpenAICompatibleBaseURL("  ")).toBe("");
  });
});
