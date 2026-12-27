import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { portfolio } from '../core/content';

/** Every skill on the résumé. Choosing a project shows which ones it used. */
@Component({
  selector: 'app-skills',
  template: `
    <section class="wrap section">
      <h2>Skills, and where I used them</h2>

      <div class="filters" role="group" aria-label="Show the skills used in one project">
        @for (f of filters; track f.slug) {
          <button type="button" [attr.aria-pressed]="chosen() === f.slug" (click)="chosen.set(f.slug)">
            {{ f.name }}
          </button>
        }
      </div>
      <p class="sr-only" aria-live="polite">{{ summary() }}</p>

      <dl>
        @for (group of groups; track group.group) {
          <div>
            <dt>{{ group.group }}</dt>
            <dd>
              @for (item of group.items; track item.name) {
                <span [class.off]="chosen() && !item.usedIn.includes(chosen())">{{ item.name }}</span>
              }
            </dd>
          </div>
        }
      </dl>
    </section>
  `,
  styleUrl: './skills.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Skills {
  protected readonly groups = portfolio.skills;
  protected readonly chosen = signal('');
  protected readonly filters = [
    { slug: '', name: 'Everything' },
    { slug: 'us-payroll-platform', name: 'US payroll' },
    { slug: 'invoice-automation', name: 'Invoice automation' },
    { slug: 'talentpilot', name: 'TalentPilot' },
    { slug: 'budget-sellout-reporting', name: 'Reporting portal' },
    { slug: 'investment-research-platform', name: 'Investment research' },
    { slug: 'cms-websites', name: 'Websites' },
    { slug: 'automation-erp', name: 'Automation and ERP' },
  ];

  protected readonly summary = computed(() => {
    const slug = this.chosen();
    if (!slug) return 'Showing every skill.';
    const names = this.groups.flatMap((g) => g.items.filter((i) => i.usedIn.includes(slug)).map((i) => i.name));
    return `${names.length} skills used: ${names.join(', ')}.`;
  });
}
