import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../core/seo.service';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="wrap">
      <h1>This page doesn’t exist.</h1>
      <p>The link may be old or mistyped. Everything on this site starts from the home page.</p>
      <a class="button" routerLink="/">Go to the home page</a>
    </section>
  `,
  styles: `
    section {
      display: grid;
      justify-items: start;
      gap: 1.6rem;
      min-height: 65vh;
      align-content: center;
    }
    h1 {
      font-size: clamp(2.6rem, 6vw, 5rem);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {
  constructor() {
    inject(SeoService).set({
      title: 'Page not found, Suveen Ram',
      description: 'This page doesn’t exist.',
      path: '/',
    });
  }
}
