import {
  REMOTE_PROVIDERS,
  type RemoteProvider,
} from "../constants/remote-providers";

export function isRemoteProvider(provider: string): provider is RemoteProvider {
  return Object.values(REMOTE_PROVIDERS).includes(provider as RemoteProvider);
}

export function isOllamaEmbeddingModelName(name: string): boolean {
  return name.toLowerCase().includes("embed");
}

export function normalizeOllamaUrl(url: string): string {
  return url.trim().replace(/\/+$/, "");
}

// A path segment that already names an API version: /v1, /v2, /v1beta,
// /v1alpha2 ... Gemini's OpenAI-compatible endpoint is
// https://generativelanguage.googleapis.com/v1beta/openai, which must be used
// as-is.
const API_VERSION_SEGMENT_RE = /^v\d+(?:(?:alpha|beta)\d*)?$/i;

function pathHasApiVersion(url: string): boolean {
  let pathname: string;
  try {
    pathname = new URL(url).pathname;
  } catch {
    // No scheme ("api.example.com/v1"): treat everything after the host as
    // the path.
    pathname = url.replace(/^[^/]*/, "");
  }
  return pathname
    .split("/")
    .some((segment) => API_VERSION_SEGMENT_RE.test(segment));
}

/**
 * Normalizes an OpenAI-compatible base URL. Most servers (LM Studio, vLLM,
 * llama.cpp ...) are entered without a version and get "/v1" appended. A URL
 * whose path already contains a version segment (".../v1", ".../v1beta/openai",
 * ".../api/v2") is kept as entered.
 */
export function normalizeOpenAICompatibleBaseURL(baseURL: string): string {
  const normalized = baseURL.trim().replace(/\/+$/, "");
  if (!normalized) {
    return normalized;
  }

  return pathHasApiVersion(normalized) ? normalized : `${normalized}/v1`;
}
