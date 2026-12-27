import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { portfolio } from '../core/content';
import { InboxService } from '../core/inbox.service';
import { SeoService } from '../core/seo.service';

@Component({
  selector: 'app-resume',
  imports: [RouterLink],
  templateUrl: './resume.html',
  styleUrl: './resume.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Resume {
  protected readonly inbox = inject(InboxService);
  protected readonly data = portfolio;
  /** The file the visitor just downloaded. */
  protected readonly taken = signal('');
  protected readonly jobs = portfolio.experience.map((job) => ({
    ...job,
    projects: job.projects.map((slug) => portfolio.projects.find((p) => p.slug === slug)!),
  }));

  constructor() {
    inject(SeoService).set({
      title: 'Resume, Suveen Ram',
      description: 'Resume of Suveen Ram, full stack .NET developer in Chennai. Read it here or download the PDF.',
      path: '/resume/',
    });
  }

  protected download(label: string): void {
    this.taken.set(label);
    this.inbox.resume('downloaded', label);
  }
}
