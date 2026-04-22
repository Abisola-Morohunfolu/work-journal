export type AuthTokenProvider = () => Promise<string | null | undefined>;

export type HeaderValue = string;

export type HeaderRecord = Record<string, HeaderValue>;

export interface ApiRequestOptions<TBody = unknown> {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  path: string;
  query?: Record<string, string | number | boolean | undefined>;
  body?: TBody;
  headers?: HeaderRecord;
}

export interface ApiTransport {
  request<TResponse, TBody = unknown>(options: ApiRequestOptions<TBody>): Promise<TResponse>;
}

export interface CreateApiTransportOptions {
  baseUrl: string;
  fetch?: typeof fetch;
  getAccessToken?: AuthTokenProvider;
  headers?: HeaderRecord;
}

export type CreateApiClientOptions = CreateApiTransportOptions;
