import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeService } from '../core/theme.service';

@Component({
  selector: 'app-site-header',
  imports: [RouterLink],
  template: `
    <header (keydown.escape)="open.set(false)">
      <div class="wrap bar">
        <a class="name" routerLink="/" (click)="open.set(false)">Suveen Ram</a>

        <nav id="menu" aria-label="Main" [class.open]="open()">
          @for (link of links; track link.fragment) {
            <a routerLink="/" [fragment]="link.fragment" (click)="open.set(false)">{{ link.name }}</a>
          }
          <a routerLink="/resume" (click)="open.set(false)">Resume</a>
        </nav>

        <button
          type="button"
          class="theme"
          (click)="theme.toggle()"
          [attr.aria-label]="theme.theme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
          [title]="theme.theme() === 'dark' ? 'Light mode' : 'Dark mode'"
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6" />
            <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
          </svg>
        </button>
        <button
          type="button"
          class="menu"
          aria-controls="menu"
          [attr.aria-expanded]="open()"
          (click)="open.set(!open())"
        >
          {{ open() ? 'Close' : 'Menu' }}
        </button>
      </div>
    </header>
  `,
  styles: `
    :host {
      display: block;
      position: sticky;
      top: 0;
      z-index: 10;
    }
    header {
      background: color-mix(in srgb, var(--page) 94%, transparent);
      backdrop-filter: blur(10px);
    }
    .bar {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      min-height: 4.5rem;
    }
    .name {
      margin-right: auto;
      font-family: var(--display);
      font-size: 1.3rem;
      font-weight: 750;
      letter-spacing: -0.02em;
      text-decoration: none;
    }
    nav {
      display: flex;
    }
    nav a {
      padding: 0.7rem 1rem;
      font-weight: 550;
      text-decoration: none;
    }
    nav a:hover {
      text-decoration: underline;
      text-decoration-thickness: 2px;
      text-underline-offset: 0.4em;
    }
    button {
      min-width: 2.75rem;
      height: 2.75rem;
      padding: 0;
      border: 0;
      background: none;
    }
    .theme {
      display: grid;
      place-items: center;
    }
    .theme svg {
      transition: rotate 0.35s;
    }
    :host-context([data-theme='dark']) .theme svg {
      rotate: 180deg;
    }
    .menu {
      display: none;
      padding: 0 0.4rem;
      font-weight: 650;
    }
    @media (max-width: 48rem) {
      .menu {
        display: block;
      }
      nav {
        position: absolute;
        inset: 100% 0 auto;
        flex-direction: column;
        padding: 0.5rem var(--gutter) 1.5rem;
        background: var(--page);
        border-bottom: 1.5px solid var(--ink);
        visibility: hidden;
        translate: 0 -0.5rem;
        opacity: 0;
        transition: opacity 0.16s, translate 0.16s, visibility 0.16s;
      }
      nav.open {
        visibility: visible;
        translate: 0 0;
        opacity: 1;
      }
      nav a {
        padding: 0.75rem 0;
        font-family: var(--display);
        font-size: 1.6rem;
        font-weight: 650;
        line-height: 1.2;
      }
    }
    @media print {
      :host {
        display: none;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteHeader {
  protected readonly theme = inject(ThemeService);
  protected readonly open = signal(false);
  protected readonly links = [
    { name: 'Work', fragment: 'work' },
    { name: 'Experience', fragment: 'experience' },
    { name: 'Skills', fragment: 'skills' },
    { name: 'Contact', fragment: 'contact' },
  ];
}
