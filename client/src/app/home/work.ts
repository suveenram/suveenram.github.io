import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { findProject, portfolio } from '../core/content';
import { AgentRun } from '../work/agent-run';
import { InvoiceMatch } from '../work/invoice-match';
import { LoadTime } from '../work/load-time';

@Component({
  selector: 'app-work',
  imports: [RouterLink, AgentRun, InvoiceMatch, LoadTime],
  templateUrl: './work.html',
  styleUrl: './work.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Work {
  protected readonly invoices = findProject('invoice-automation')!;
  protected readonly talentpilot = findProject('talentpilot')!;
  protected readonly reporting = findProject('budget-sellout-reporting')!;
  protected readonly investment = findProject('investment-research-platform')!;
  protected readonly more = portfolio.moreWork;
  protected readonly side = portfolio.sideProjects;
}
