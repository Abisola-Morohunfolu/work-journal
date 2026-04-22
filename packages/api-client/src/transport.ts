import { ApiError } from "./errors";
import type { ApiRequestOptions, CreateApiTransportOptions, HeaderRecord } from "./types";

function buildQueryString(query: ApiRequestOptions["query"]) {
  if (!query) {
    return "";
  }

  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value === undefined) {
      continue;
    }

    params.set(key, String(value));
  }

  const serialized = params.toString();

  return serialized.length > 0 ? `?${serialized}` : "";
}

function mergeHeaders(...headers: Array<HeaderRecord | undefined>) {
  const merged: HeaderRecord = {};

  for (const headerSet of headers) {
    if (!headerSet) {
      continue;
    }

    Object.assign(merged, headerSet);
  }

  return merged;
}

export function createApiTransport(options: CreateApiTransportOptions) {
  const baseUrl = options.baseUrl.replace(/\/+$/, "");
  const fetchImpl = options.fetch ?? globalThis.fetch;

  if (!fetchImpl) {
    throw new Error("No fetch implementation was provided to the API client.");
  }

  return {
    async request<TResponse, TBody = unknown>({
      method = "GET",
      path,
      query,
      body,
      headers
    }: ApiRequestOptions<TBody>): Promise<TResponse> {
      const token = await options.getAccessToken?.();
      const requestHeaders = mergeHeaders(options.headers, headers);

      if (body !== undefined) {
        requestHeaders["Content-Type"] = "application/json";
      }

      if (token) {
        requestHeaders.Authorization = `Bearer ${token}`;
      }

      const requestInit: RequestInit = {
        method,
        headers: requestHeaders
      };

      if (body !== undefined) {
        requestInit.body = JSON.stringify(body);
      }

      const response = await fetchImpl(`${baseUrl}${path}${buildQueryString(query)}`, requestInit);

      const isJson = response.headers.get("content-type")?.includes("application/json") ?? false;
      const responseBody: unknown = isJson ? await response.json() : await response.text();

      if (!response.ok) {
        throw new ApiError(
          `API request failed with status ${response.status} for ${method} ${path}`,
          response.status,
          responseBody,
        );
      }

      return responseBody as TResponse;
    }
  };
}

export type ApiTransportInstance = ReturnType<typeof createApiTransport>;
