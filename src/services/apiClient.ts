import API_URL, { apiFetch } from "../../config";

export const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? API_URL;

export type ApiErrorPayload = {
  status?: string;
  success?: boolean;
  message?: string;
  [key: string]: unknown;
};

export class ApiError extends Error {
  status: number;
  payload: ApiErrorPayload | null;

  constructor(message: string, status: number, payload: ApiErrorPayload | null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

type UnauthorizedHandler = () => void;
type NetworkHandler = (offline: boolean) => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;
let networkHandler: NetworkHandler | null = null;

/** Dipasang sekali di root layout untuk mengarahkan ke layar Masuk. */
export function setUnauthorizedHandler(fn: UnauthorizedHandler | null) {
  unauthorizedHandler = fn;
}

/** Dipakai spanduk "Server Offline" di layar Masuk (layar 26). */
export function setNetworkStatusHandler(fn: NetworkHandler | null) {
  networkHandler = fn;
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  /** Kirim Bearer otomatis (default true). */
  auth?: boolean;
  headers?: Record<string, string>;
};

function buildUrl(path: string, query?: RequestOptions["query"]): string {
  const base = BASE_URL.replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  if (!query) return `${base}${cleanPath}`;
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, String(value));
    }
  });
  const qs = params.toString();
  return qs ? `${base}${cleanPath}?${qs}` : `${base}${cleanPath}`;
}

/**
 * Satu pintu request JSON. Token Bearer ditambahkan oleh config.js dari
 * SecureStore, 401 memicu logout, kegagalan jaringan dilaporkan ke UI.
 */
export async function apiRequest<T = ApiErrorPayload>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { method = "GET", body, query, headers } = options;

  let response: Response;
  try {
    response = await apiFetch(buildUrl(path, query), {
      method,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch (error) {
    networkHandler?.(true);
    throw new ApiError(
      error instanceof Error ? error.message : "Tidak dapat terhubung ke server.",
      0,
      null,
    );
  }

  networkHandler?.(false);

  let payload: ApiErrorPayload | null = null;
  const text = await response.text();
  if (text) {
    try {
      payload = JSON.parse(text) as ApiErrorPayload;
    } catch {
      payload = { message: text };
    }
  }

  if (response.status === 401) {
    unauthorizedHandler?.();
    throw new ApiError(payload?.message ?? "Sesi berakhir. Silakan masuk lagi.", 401, payload);
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.message ?? `Permintaan gagal (${response.status}).`,
      response.status,
      payload,
    );
  }

  return (payload ?? {}) as T;
}

export function apiGet<T = ApiErrorPayload>(
  path: string,
  query?: RequestOptions["query"],
): Promise<T> {
  return apiRequest<T>(path, { query });
}

export function apiPost<T = ApiErrorPayload>(
  path: string,
  body?: unknown,
): Promise<T> {
  return apiRequest<T>(path, { method: "POST", body: body ?? {} });
}
