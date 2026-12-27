import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { portfolio } from '../core/content';
import { calculatePay } from '../core/payroll';
import { Rosette } from '../shared/rosette';
import { DEFAULT_WEEK, Timecard } from './timecard';

@Component({
  selector: 'app-hero',
  imports: [Rosette, Timecard, RouterLink],
  template: `
    <div class="wrap hero">
      <app-rosette class="rosette" [days]="split()" />

      <div class="words">
        <h1>{{ profile.headline }}</h1>
        <p class="intro">{{ profile.intro }}</p>
        <div class="actions">
          <a class="button" routerLink="/" fragment="work">See the work</a>
          <a class="button quiet" routerLink="/resume">View résumé</a>
        </div>
      </div>

      <app-timecard class="timecard" [(hours)]="hours" />
    </div>
  `,
  styles: `
    :host {
      display: block;
      overflow: clip;
    }
    .hero {
      position: relative;
      display: grid;
      grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr);
      gap: clamp(2rem, 5vw, 6rem);
      align-items: center;
      padding-block: clamp(2rem, 4vw, 4rem) clamp(4rem, 7vw, 7rem);
    }
    .rosette {
      position: absolute;
      z-index: 0;
      width: min(76rem, 88vw);
      right: 0;
      top: 50%;
      translate: 19% -50%;
    }
    .words,
    .timecard {
      position: relative;
      z-index: 1;
    }
    h1 {
      font-size: clamp(2.9rem, 6.3vw, 5.9rem);
      font-weight: 750;
      line-height: 0.98;
      letter-spacing: -0.035em;
    }
    .intro {
      margin-top: clamp(1.4rem, 2.4vw, 2.2rem);
      max-width: 32rem;
      font-size: clamp(1.08rem, 1.3vw, 1.25rem);
      line-height: 1.55;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.8rem;
      margin-top: clamp(1.6rem, 2.6vw, 2.4rem);
    }
    @media (max-width: 62rem) {
      .hero {
        grid-template-columns: minmax(0, 1fr);
        gap: 3rem;
      }
      .rosette {
        width: max(38rem, 105vw);
        top: 23rem;
        translate: 34% 0;
      }
      .timecard {
        max-width: 40rem;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Hero {
  protected readonly profile = portfolio.profile;
  protected readonly hours = signal<number[]>(DEFAULT_WEEK);
  protected readonly split = computed(
    () => calculatePay({ hourlyRate: 1, hours: this.hours(), missedMeals: [] }).days,
  );
}
