import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./home/home').then((m) => m.Home) },
  { path: 'work/:slug', loadComponent: () => import('./work/case-study').then((m) => m.CaseStudy) },
  { path: 'resume', loadComponent: () => import('./resume/resume').then((m) => m.Resume) },
  { path: '**', loadComponent: () => import('./shared/not-found').then((m) => m.NotFound) },
];
