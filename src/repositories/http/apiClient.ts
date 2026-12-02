import { appConfig } from '@/config/appConfig';
import { AppError } from '@/models/errors';

export interface HttpRequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  token?: string;
}

/**
 * Lightweight typed HTTP client prepared for future NestJS backend integration.
 */
export class ApiClient {
  private readonly baseUrl: string;

  constructor(baseUrl = appConfig.API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  async request<T>(path: string, options: HttpRequestOptions = {}): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    if (!response.ok) {
      let message = `Request failed (${response.status})`;
      try {
        const errBody = (await response.json()) as { message?: string };
        if (errBody?.message) message = errBody.message;
      } catch {
        // ignore parse failure
      }
      throw new AppError(response.status === 401 ? 'AUTH_ERROR' : 'NETWORK_ERROR', message);
    }

    return (await response.json()) as T;
  }
}

export const apiClient = new ApiClient();
