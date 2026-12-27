import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { portfolio } from '../core/content';
import { SeoService } from '../core/seo.service';
import { Contact } from './contact';
import { Experience } from './experience';
import { Hero } from './hero';
import { PayRun } from './pay-run';
import { Skills } from './skills';
import { Work } from './work';

@Component({
  selector: 'app-home',
  imports: [Hero, PayRun, Work, Experience, Skills, Contact],
  template: `
    <app-hero />
    <app-pay-run id="work" />
    <app-work />
    <app-experience id="experience" />
    <app-skills id="skills" />
    <app-contact id="contact" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  constructor() {
    inject(SeoService).set({
      title: `${portfolio.profile.name}, full stack .NET developer`,
      description:
        'Full stack .NET developer in Chennai. US payroll, ACH and tax, invoice automation, SSRS reporting and AI agents. Claude Certified Architect.',
      path: '/',
    });
  }
}
