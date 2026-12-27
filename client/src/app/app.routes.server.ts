import { RenderMode, ServerRoute } from '@angular/ssr';
import { portfolio } from './core/content';

/** Every page is written out as plain HTML at build time, so GitHub Pages can serve it. */
export const serverRoutes: ServerRoute[] = [
  {
    path: 'work/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => portfolio.projects.map(({ slug }) => ({ slug })),
  },
  { path: '**', renderMode: RenderMode.Prerender },
];
