import { DOCUMENT, Injectable, inject, signal } from '@angular/core';

export type Theme = 'light' | 'dark';

/** The first theme is set by a small script in index.html, before the page paints. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  readonly theme = signal<Theme>(
    this.document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light',
  );

  toggle(): void {
    const next: Theme = this.theme() === 'dark' ? 'light' : 'dark';
    this.document.documentElement.setAttribute('data-theme', next);
    this.theme.set(next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Private browsing can block storage. The choice then lasts for this visit.
    }
  }
}
