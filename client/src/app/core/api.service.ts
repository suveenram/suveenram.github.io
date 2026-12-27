import { Injectable, computed, inject } from '@angular/core';
import { ConfigService } from './config.service';
import { PayInput, PayResult } from './payroll';

export interface ContactMessage {
  name: string;
  email: string;
  message: string;
  /** Hidden field. People leave it empty, bots fill it in. */
  website: string;
}

export class ApiError extends Error {}

/** Talks to the .NET Web API in /api. */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly config = inject(ConfigService);
  readonly available = computed(() => this.config.apiBaseUrl() !== '');

  sendMessage(message: ContactMessage): Promise<void> {
    return this.post('/api/contact', message, 75_000);
  }

  calculatePay(input: PayInput): Promise<PayResult> {
    return this.post('/api/payroll/california', input, 75_000);
  }

  // The long timeout is deliberate: free hosting can take about a minute to wake up.
  private async post<T>(path: string, body: unknown, timeoutMs: number): Promise<T> {
    let response: Response;
    try {
      response = await fetch(this.config.apiBaseUrl() + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch {
      throw new ApiError('The server did not answer.');
    }
    if (!response.ok) {
      const problem = (await response.json().catch(() => null)) as { detail?: string; title?: string } | null;
      throw new ApiError(problem?.detail ?? problem?.title ?? `The server answered with an error (${response.status}).`);
    }
    return (response.status === 202 || response.status === 204 ? undefined : await response.json()) as T;
  }
}
