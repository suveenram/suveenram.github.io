import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { portfolio } from '../core/content';
import { InboxService } from '../core/inbox.service';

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
      @if (inbox.tellsAboutVisitors()) {
        <p class="soft note">
          @if (inbox.ownBrowser()) {
            This browser is marked as Suveen’s own, so its visits and downloads don’t send an email.
          } @else {
            When you visit or take a resume, I get a short email with the time, your type of device, time zone and
            language, and the site or link that brought you here. No cookies are used.
          }
        </p>
      }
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
    .note {
      flex-basis: 100%;
      max-width: 46rem;
      font-size: 0.88rem;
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
  protected readonly inbox = inject(InboxService);
  protected readonly profile = portfolio.profile;
}
