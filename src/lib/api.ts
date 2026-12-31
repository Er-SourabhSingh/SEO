export class ApiError extends Error {
  constructor(message: string, public code: string) {
    super(message);
  }
}

export async function api<T>(path: string, body?: unknown, headers?: Record<string, string>): Promise<T> {
  const res = await fetch(path, body === undefined ? undefined : { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) }).catch(() => {
    throw new ApiError("Could not reach the server. Check your connection.", "offline");
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(data?.error ?? "Something went wrong. Try again.", data?.code ?? "unknown");
  return data as T;
}
