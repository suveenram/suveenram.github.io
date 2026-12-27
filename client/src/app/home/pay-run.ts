import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { portfolio } from '../core/content';

/** The seven steps of a pay run, and what Suveen built in each. */
@Component({
  selector: 'app-pay-run',
  imports: [RouterLink],
  templateUrl: './pay-run.html',
  styleUrl: './pay-run.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PayRun {
  /** The case study page already has its own heading and needs no link to itself. */
  readonly embedded = input(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly stages = portfolio.payRun;
  protected readonly project = portfolio.projects[0];
  protected readonly index = signal(0);
  protected readonly stage = computed(() => this.stages[this.index()]);
  protected readonly next = computed(() => this.stages[this.index() + 1]);

  protected onKey(event: KeyboardEvent): void {
    const last = this.stages.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: this.index() + 1,
      ArrowRight: this.index() + 1,
      ArrowUp: this.index() - 1,
      ArrowLeft: this.index() - 1,
      Home: 0,
      End: last,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    this.select(Math.min(last, Math.max(0, moves[event.key])), true);
  }

  protected select(index: number, focus = false): void {
    this.index.set(index);
    const tab = this.host.nativeElement.querySelector<HTMLElement>(`#stage-${this.stages[index].id}`);
    if (focus) tab?.focus({ preventScroll: true });
    // On a phone the steps sit in a sideways strip, so bring the chosen one into it.
    const strip = tab?.parentElement;
    if (tab && strip && strip.scrollWidth > strip.clientWidth) {
      strip.scrollTo({ left: tab.offsetLeft - strip.clientWidth / 2 + tab.offsetWidth / 2, behavior: 'smooth' });
    }
  }
}
