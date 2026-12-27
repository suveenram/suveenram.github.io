import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';

interface AgentStep {
  name: string;
  result: string;
}

type Phase = 'ready' | 'running' | 'waiting' | 'approved';

const STEPS: AgentStep[] = [
  { name: 'Plan the search', result: 'Skills, job titles and search terms taken from the job description' },
  { name: 'Search every source', result: 'Code sites, technical blogs, the web and the internal talent pool' },
  { name: 'Merge duplicates', result: 'The same person found twice becomes one profile' },
  { name: 'Score and explain', result: 'Skills, experience and location, with the reasons written out' },
  { name: 'Draft the offer', result: 'Letter and pay breakdown prepared for review' },
];

/** A small replay of one TalentPilot run. It stops until a person decides. */
@Component({
  selector: 'app-agent-run',
  template: `
    <div class="sheet">
      <div class="head">
        <h4>One agent run</h4>
        <span class="soft">Sample data</span>
      </div>

      <ol>
        @for (step of steps; track step.name; let i = $index) {
          <li [class.done]="i < current()" [class.now]="phase() === 'running' && i === current()">
            <span class="dot" aria-hidden="true"></span>
            <div>
              <b>{{ step.name }}</b>
              <span class="soft">{{ step.result }}</span>
            </div>
          </li>
          @if (i === 3) {
            <li class="scores num" [class.done]="current() > 3" aria-label="Match scores">
              @for (c of candidates; track c.name) {
                <div [style.--score]="current() > 3 ? c.score : 0">
                  <span>{{ c.name }}</span>
                  <i></i>
                  <b>{{ current() > 3 ? c.score : '' }}</b>
                </div>
              }
            </li>
          }
        }
        <li class="human" [class.now]="phase() === 'waiting'" [class.done]="phase() === 'approved'">
          <span class="dot" aria-hidden="true"></span>
          <div aria-live="polite">
            <b>A person decides</b>
            @switch (phase()) {
              @case ('waiting') {
                <span>Offer version {{ version() }} is ready. The agent stops here until you choose.</span>
              }
              @case ('approved') {
                <span>You approved version {{ version() }}. That decision was never the agent’s to make.</span>
              }
              @default {
                <span class="soft">The agent can’t send an offer on its own</span>
              }
            }
          </div>
        </li>
      </ol>

      <div class="actions">
        @switch (phase()) {
          @case ('ready') {
            <button type="button" class="button" (click)="run()">Run the agent</button>
          }
          @case ('running') {
            <button type="button" class="button" disabled>Working</button>
          }
          @case ('waiting') {
            <button type="button" class="button" (click)="phase.set('approved')">Approve the offer</button>
            <button type="button" class="button quiet" (click)="revise()">Ask for changes</button>
          }
          @case ('approved') {
            <button type="button" class="button quiet" (click)="run()">Run it again</button>
          }
        }
      </div>
    </div>
  `,
  styleUrl: './agent-run.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AgentRun {
  protected readonly steps = STEPS;
  protected readonly candidates = [
    { name: 'Candidate A', score: 91 },
    { name: 'Candidate B', score: 84 },
    { name: 'Candidate C', score: 67 },
  ];

  protected readonly current = signal(0);
  protected readonly phase = signal<Phase>('ready');
  protected readonly version = signal(1);
  protected readonly finished = computed(() => this.current() >= STEPS.length);

  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected run(): void {
    this.version.set(1);
    this.start(0);
  }

  /** Changes go back to drafting, and come back as a new version to approve. */
  protected revise(): void {
    this.version.update((v) => v + 1);
    this.start(STEPS.length - 1);
  }

  private start(from: number): void {
    clearTimeout(this.timer);
    this.phase.set('running');
    this.current.set(from);
    const advance = () => {
      this.current.update((c) => c + 1);
      if (this.finished()) this.phase.set('waiting');
      else this.timer = setTimeout(advance, 850);
    };
    this.timer = setTimeout(advance, 850);
  }
}
