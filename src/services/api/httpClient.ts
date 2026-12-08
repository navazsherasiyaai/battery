import { BRAND_CONFIG } from '@/src/config/brand.config';

export class ApiClient {
  private baseUrl: string;

  constructor(baseUrl = BRAND_CONFIG.api.baseUrl) {
    this.baseUrl = baseUrl;
  }

  async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    if (!this.baseUrl) {
      throw new Error('VITE_API_BASE_URL is not configured; using mock services.');
    }
    const res = await fetch(`${this.baseUrl}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers || {}),
      },
      ...options,
    });
    if (!res.ok) {
      throw new Error(`API Error ${res.status}: ${res.statusText}`);
    }
    return res.json() as Promise<T>;
  }
}

export const httpClient = new ApiClient();
