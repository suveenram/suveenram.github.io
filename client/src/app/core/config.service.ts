import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * Reads /app-config.json when the page opens. Leave apiBaseUrl empty and the
 * site works on its own; fill it in and the contact form and the API check use
 * the .NET Web API.
 */
@Injectable({ providedIn: 'root' })
export class ConfigService {
  readonly apiBaseUrl = signal('');

  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      void this.load();
    }
  }

  private async load(): Promise<void> {
    try {
      const response = await fetch('app-config.json', { cache: 'no-cache' });
      if (!response.ok) return;
      const config: { apiBaseUrl?: string } = await response.json();
      this.apiBaseUrl.set((config.apiBaseUrl ?? '').trim().replace(/\/+$/, ''));
    } catch {
      // No config file or no network: carry on without the API.
    }
  }
}
