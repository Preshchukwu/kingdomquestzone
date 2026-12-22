/** Client-side fetch helper for our own API. UI code must use this instead of raw fetch. */

export type ApiErrorBody = {
  code: string;
  message?: string;
  details?: unknown;
  issues?: unknown;
};

export class ApiClientError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly body: ApiErrorBody | null,
  ) {
    super(body?.message ?? code);
    this.name = "ApiClientError";
  }
}

type Envelope<T> = { ok: true; data: T } | { ok: false; error: ApiErrorBody };

export async function apiFetch<T>(path: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const { json, headers, ...rest } = init ?? {};
  const res = await fetch(path, {
    ...rest,
    headers: { ...(json !== undefined ? { "Content-Type": "application/json" } : {}), ...headers },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });

  const payload = (await res.json().catch(() => null)) as Envelope<T> | null;
  if (!payload) throw new ApiClientError(res.status, "INVALID_RESPONSE", null);
  if (!payload.ok) throw new ApiClientError(res.status, payload.error.code, payload.error);
  return payload.data;
}

/** Friendly, on-brand messages for known error codes. */
export function friendlyError(err: unknown): string {
  if (!(err instanceof ApiClientError)) return "Something went wrong. Please try again.";
  switch (err.code) {
    case "RATE_LIMITED":
      return "Whoa, slow down! Try again in a minute.";
    case "VALIDATION_FAILED":
      return "Please check the highlighted fields.";
    case "UNAUTHORIZED":
      return "Please sign in to continue.";
    case "BOT_CHECK_FAILED":
      return "We couldn't verify you're human. Please try again.";
    default:
      return err.message || "Something went wrong. Please try again.";
  }
}
