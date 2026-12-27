import { ChangeDetectionStrategy, Component } from '@angular/core';
import { portfolio } from '../core/content';

@Component({
  selector: 'app-site-footer',
  template: `
    <footer class="wrap">
      <p>{{ profile.name }}, {{ profile.location }}</p>
      <ul>
        <li><a [href]="profile.linkedin" target="_blank" rel="noopener">LinkedIn</a></li>
        <li><a [href]="profile.github" target="_blank" rel="noopener">GitHub</a></li>
        <li><a [href]="'mailto:' + profile.email">Email</a></li>
      </ul>
      <p class="soft">Built with Angular and a .NET Web API.</p>
    </footer>
  `,
  styles: `
    footer {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 1rem 2.5rem;
      padding-block: 2rem 2.5rem;
      font-size: 0.95rem;
    }
    ul {
      display: flex;
      gap: 1.5rem;
    }
    @media print {
      :host {
        display: none;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteFooter {
  protected readonly profile = portfolio.profile;
}
