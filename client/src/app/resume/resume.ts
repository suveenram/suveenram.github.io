import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { portfolio } from '../core/content';
import { SeoService } from '../core/seo.service';

@Component({
  selector: 'app-resume',
  templateUrl: './resume.html',
  styleUrl: './resume.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Resume {
  protected readonly data = portfolio;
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
}
