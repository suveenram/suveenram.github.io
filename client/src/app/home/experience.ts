import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { findProject, portfolio } from '../core/content';

@Component({
  selector: 'app-experience',
  imports: [RouterLink],
  template: `
    <section class="tint">
      <div class="wrap section grid">
        <h2>Experience</h2>

        <div class="jobs">
          @for (job of jobs; track job.company) {
            <article>
              <header>
                <h3>{{ job.company }}</h3>
                <p>{{ job.role }}</p>
                <p class="soft num">{{ job.from }} to {{ job.to }}, {{ job.location }}</p>
              </header>
              <div>
                <ul class="points">
                  @for (point of job.points; track point) {
                    <li>{{ point }}</li>
                  }
                </ul>
                <p class="projects">
                  @for (p of job.projects; track p.slug; let last = $last) {
                    <a [routerLink]="['/work', p.slug]">{{ p.title }}</a>{{ last ? '' : ', ' }}
                  }
                </p>
              </div>
            </article>
          }
        </div>

        <div class="learned">
          <div class="certificate">
            <svg viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden="true">
              @for (path of border; track $index) {
                <path [attr.d]="path" vector-effect="non-scaling-stroke" />
              }
            </svg>
            <div>
              <p>Certified</p>
              <h3>{{ certificate.name }}</h3>
              <p>{{ certificate.issuer }}</p>
              @if (certificate.url) {
                <a [href]="certificate.url" target="_blank" rel="noopener">Verify this certificate</a>
              }
            </div>
          </div>

          <ul class="education">
            @for (e of education; track e.name) {
              <li>
                <h4>{{ e.name }}</h4>
                <p>{{ e.place }}</p>
                <p class="soft num">{{ e.years }}, {{ e.result }}</p>
              </li>
            }
          </ul>
        </div>
      </div>
    </section>
  `,
  styleUrl: './experience.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Experience {
  protected readonly jobs = portfolio.experience.map((job) => ({
    ...job,
    projects: job.projects.map((slug) => findProject(slug)!),
  }));
  protected readonly certificate = portfolio.certifications[0];
  protected readonly education = portfolio.education;
  protected readonly border = wovenBorder(400, 220, 13);
}

/** Woven border lines like the ones on share certificates: four braided sides and a small rosette in each corner. */
function wovenBorder(width: number, height: number, inset: number): string[] {
  const strands = 5;
  const reach = inset * 0.62;
  const line = (count: number, point: (t: number) => [number, number]) =>
    'M' +
    Array.from({ length: count + 1 }, (_, i) => point(i / count).map((n) => n.toFixed(1)).join(' ')).join('L');

  return Array.from({ length: strands * 2 }, (_, s) => {
    const phase = (Math.PI * 2 * s) / strands;
    const direction = s < strands ? 1 : -1;
    const start = inset + reach;
    const braid = (t: number, waves: number) => Math.sin(direction * t * waves * Math.PI * 2 + phase) * reach;
    const across = (t: number) => start + t * (width - start * 2);
    const down = (t: number) => start + t * (height - start * 2);
    const corner = (x: number, y: number) =>
      line(72, (t) => {
        const angle = t * Math.PI * 2;
        const r = reach * (0.62 + 0.38 * Math.sin(direction * 5 * angle + phase));
        return [x + r * Math.cos(angle), y + r * Math.sin(angle)];
      });

    return [
      line(220, (t) => [across(t), inset + braid(t, 22)]),
      line(220, (t) => [across(t), height - inset + braid(t, 22)]),
      line(120, (t) => [inset + braid(t, 12), down(t)]),
      line(120, (t) => [width - inset + braid(t, 12), down(t)]),
      corner(inset, inset),
      corner(width - inset, inset),
      corner(inset, height - inset),
      corner(width - inset, height - inset),
    ].join('');
  });
}
