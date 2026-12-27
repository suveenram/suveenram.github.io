import { ChangeDetectionStrategy, Component, computed, inject, model, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ApiError, ApiService } from '../core/api.service';
import { DaySplit, PayResult, calculatePay } from '../core/payroll';

export const DEFAULT_WEEK = [8, 8, 10.5, 8, 13, 0, 0];

const MAX_HOURS = 16;
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** A working time card: change the hours and California overtime rules set the pay. */
@Component({
  selector: 'app-timecard',
  imports: [DecimalPipe],
  templateUrl: './timecard.html',
  styleUrl: './timecard.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Timecard {
  protected readonly api = inject(ApiService);

  readonly hours = model<number[]>(DEFAULT_WEEK);
  protected readonly rate = signal(28);
  protected readonly missed = signal<number[]>([]);
  protected readonly activeDay = signal(4);

  protected readonly days = DAYS;
  protected readonly max = MAX_HOURS;
  protected readonly presets = [
    { name: 'Normal week', hours: [8, 8, 8, 8, 8, 0, 0] },
    { name: 'Long Friday', hours: DEFAULT_WEEK },
    { name: 'Seven days straight', hours: [8, 8, 8, 8, 8, 6, 10] },
  ];

  protected readonly pay = computed(() =>
    calculatePay({ hourlyRate: this.rate(), hours: this.hours(), missedMeals: this.missed() }),
  );

  protected readonly rows = computed(() => {
    const p = this.pay();
    const rate = this.rate();
    return [
      { ink: 'teal', label: 'Normal', hours: p.regularHours, rate, amount: p.regularPay },
      { ink: 'violet', label: 'Time and a half', hours: p.overtimeHours, rate: rate * 1.5, amount: p.overtimePay },
      { ink: 'rose', label: 'Double time', hours: p.doubleTimeHours, rate: rate * 2, amount: p.doubleTimePay },
      { ink: 'hole', label: 'Missed meals', hours: p.premiumHours, rate, amount: p.premiumPay },
    ];
  });

  protected readonly explanation = computed(() => {
    const day = this.activeDay();
    return explain(DAYS[day], day, this.hours(), this.pay().days[day], this.missed().includes(day));
  });

  protected readonly check = signal<{ state: 'idle' | 'busy' | 'done' | 'failed'; text: string }>({
    state: 'idle',
    text: '',
  });

  protected setHours(day: number, value: number): void {
    const next = Math.min(MAX_HOURS, Math.max(0, Math.round(value * 2) / 2));
    this.activeDay.set(day);
    if (next === this.hours()[day]) return;
    this.hours.update((h) => h.map((old, i) => (i === day ? next : old)));
    this.check.set({ state: 'idle', text: '' });
  }

  protected usePreset(hours: number[]): void {
    this.hours.set([...hours]);
    this.missed.set([]);
    this.activeDay.set(hours[6] > 0 ? 6 : 4);
    this.check.set({ state: 'idle', text: '' });
  }

  protected setRate(event: Event): void {
    const value = (event.target as HTMLInputElement).valueAsNumber;
    if (Number.isFinite(value) && value >= 1 && value <= 500) {
      this.rate.set(Math.round(value * 100) / 100);
      this.check.set({ state: 'idle', text: '' });
    }
  }

  protected restoreRate(event: Event): void {
    (event.target as HTMLInputElement).value = this.rate().toFixed(2);
  }

  protected toggleMeal(day: number): void {
    this.activeDay.set(day);
    this.missed.update((m) => (m.includes(day) ? m.filter((d) => d !== day) : [...m, day]));
    this.check.set({ state: 'idle', text: '' });
  }

  protected onKey(event: KeyboardEvent, day: number): void {
    const now = this.hours()[day];
    const moves: Record<string, number> = {
      ArrowUp: now + 0.5,
      ArrowRight: now + 0.5,
      ArrowDown: now - 0.5,
      ArrowLeft: now - 0.5,
      PageUp: now + 2,
      PageDown: now - 2,
      Home: 0,
      End: MAX_HOURS,
    };
    if (event.key in moves) {
      event.preventDefault();
      this.setHours(day, moves[event.key]);
    }
  }

  // A mouse can drag anywhere on the column. A finger drags the handle, so
  // swiping past the chart still scrolls the page, and a tap sets the hours.
  protected onPointerDown(event: PointerEvent, day: number): void {
    const column = event.currentTarget as HTMLElement;
    this.activeDay.set(day);
    if (event.pointerType === 'mouse' || (event.target as HTMLElement).closest('.handle')) {
      column.setPointerCapture(event.pointerId);
      if (event.pointerType === 'mouse') this.setFromPointer(event, column, day);
    }
  }

  protected onPointerMove(event: PointerEvent, day: number): void {
    const column = event.currentTarget as HTMLElement;
    if (column.hasPointerCapture(event.pointerId)) this.setFromPointer(event, column, day);
  }

  protected onTap(event: MouseEvent, day: number): void {
    this.setFromPointer(event, event.currentTarget as HTMLElement, day);
  }

  private setFromPointer(event: MouseEvent, column: HTMLElement, day: number): void {
    const box = column.getBoundingClientRect();
    this.setHours(day, ((box.bottom - event.clientY) / box.height) * MAX_HOURS);
  }

  /** Runs the same week through the C# calculator and compares the two answers. */
  protected async checkWithApi(): Promise<void> {
    const mine = this.pay();
    this.check.set({ state: 'busy', text: 'Asking the .NET API. A sleeping free server can take a minute.' });
    const started = performance.now();
    try {
      const theirs: PayResult = await this.api.calculatePay({
        hourlyRate: this.rate(),
        hours: this.hours(),
        missedMeals: this.missed(),
      });
      const ms = Math.round(performance.now() - started);
      const same = theirs.grossPay === mine.grossPay;
      this.check.set({
        state: same ? 'done' : 'failed',
        text: same
          ? `The C# version agrees: $${money(theirs.grossPay)}, answered in ${ms} ms.`
          : `The C# version says $${money(theirs.grossPay)}. The two should match.`,
      });
    } catch (error) {
      this.check.set({
        state: 'failed',
        text: error instanceof ApiError ? error.message : 'Something went wrong. Try again.',
      });
    }
  }
}

function money(value: number): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function count(hours: number): string {
  return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
}

function explain(name: string, day: number, week: number[], split: DaySplit, missed: boolean): string {
  const worked = week[day];
  if (worked === 0) return `${name}: no hours, no pay.`;

  const parts = [
    split.regular ? `${count(split.regular)} at the normal rate` : '',
    split.overtime ? `${count(split.overtime)} at time and a half` : '',
    split.doubleTime ? `${count(split.doubleTime)} at double time` : '',
  ].filter(Boolean);

  let why = '';
  if (day === 6 && week.every((h) => h > 0)) {
    why = ' It’s the seventh day in a row, so overtime starts from the first hour.';
  } else if (split.regular < Math.min(worked, 8)) {
    why = ' The week went past 40 normal hours here.';
  } else if (worked > 12) {
    why = ' Overtime starts after 8 hours, double time after 12.';
  } else if (worked > 8) {
    why = ' Overtime starts after 8 hours in a day.';
  }
  const meal = missed && worked > 5 ? ' The missed meal break adds one hour of pay.' : '';

  const list = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0];
  return `${name}: ${list}.${why}${meal}`;
}
