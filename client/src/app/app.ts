import { ViewportScroller } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SiteFooter } from './shared/site-footer';
import { SiteHeader } from './shared/site-header';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SiteHeader, SiteFooter],
  template: `
    <a class="skip" href="#main" (click)="skip($event)">Skip to content</a>
    <app-site-header />
    <main id="main" tabindex="-1">
      <router-outlet />
    </main>
    <app-site-footer />
  `,
  styles: `
    main {
      outline: none;
    }
    .skip {
      position: fixed;
      z-index: 20;
      top: 0.5rem;
      left: 0.5rem;
      padding: 0.7rem 1.2rem;
      background: var(--ink);
      color: var(--page);
      translate: 0 -200%;
    }
    .skip:focus {
      translate: 0 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  constructor() {
    // Links such as /#contact stop below the fixed header, not under it.
    inject(ViewportScroller).setOffset([0, 70]);
  }

  protected skip(event: Event): void {
    event.preventDefault();
    document.getElementById('main')?.focus();
  }
}
