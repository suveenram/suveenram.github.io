import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Report load time before and after tuning. The 30% comes from the resume. */
@Component({
  selector: 'app-load-time',
  template: `
    <figure>
      <div class="row">
        <span>Before tuning</span>
        <i class="before"></i>
      </div>
      <div class="row">
        <span>After tuning</span>
        <i class="after"><b>30% less waiting</b></i>
      </div>
      <figcaption class="soft">Report load time, relative</figcaption>
    </figure>
  `,
  styles: `
    figure {
      margin: 0;
      display: grid;
      gap: 0.9rem;
    }
    .row {
      display: grid;
      gap: 0.3rem;
      font-weight: 550;
    }
    i {
      position: relative;
      display: block;
      height: 2.2rem;
      background: var(--violet);
      font-style: normal;
    }
    .after {
      width: 70%;
      background: var(--teal);
    }
    .after b {
      position: absolute;
      left: calc(100% + 0.7rem);
      top: 50%;
      translate: 0 -50%;
      width: max-content;
      max-width: 7rem;
      line-height: 1.1;
      font-weight: 650;
    }
    figcaption {
      font-size: 0.9rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoadTime {}
