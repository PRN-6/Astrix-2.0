import type { ApiResponse, HealthStatusPayload } from '@astrix/shared';
import { clientEnv } from '../utils/env';

export class ApiClientError extends Error {
  public readonly code: string;
  public readonly status: number;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const response = await fetch(`${clientEnv.apiUrl}${normalizedPath}`, {
    ...init,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  });

  const payload = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !payload.success) {
    if (!payload.success) {
      throw new ApiClientError(response.status, payload.error.code, payload.error.message);
    }
    throw new ApiClientError(response.status, 'REQUEST_FAILED', 'API request failed.');
  }

  return payload.data;
}

export function fetchHealthStatus(signal?: AbortSignal): Promise<HealthStatusPayload> {
  return apiFetch<HealthStatusPayload>('/health', { signal });
}
