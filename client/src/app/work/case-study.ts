import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { findProject, portfolio } from '../core/content';
import { SeoService } from '../core/seo.service';
import { PayRun } from '../home/pay-run';
import { NotFound } from '../shared/not-found';
import { AgentRun } from './agent-run';
import { InvoiceMatch } from './invoice-match';
import { LoadTime } from './load-time';

@Component({
  selector: 'app-case-study',
  imports: [RouterLink, AgentRun, InvoiceMatch, LoadTime, PayRun, NotFound],
  templateUrl: './case-study.html',
  styleUrl: './case-study.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CaseStudy {
  /** Comes from the address, for example /work/talentpilot. */
  readonly slug = input.required<string>();

  protected readonly project = computed(() => findProject(this.slug()));
  protected readonly next = computed(() => {
    const all = portfolio.projects;
    return all[(all.findIndex((p) => p.slug === this.slug()) + 1) % all.length];
  });

  /** Projects without a small demo beside the notes. */
  protected readonly wide = computed(() => !['talentpilot', 'budget-sellout-reporting'].includes(this.slug()));

  constructor() {
    const seo = inject(SeoService);
    effect(() => {
      const project = this.project();
      if (project) {
        seo.set({
          title: `${project.title}, Suveen Ram`,
          description: project.short,
          path: `/work/${project.slug}/`,
        });
      }
    });
  }
}
