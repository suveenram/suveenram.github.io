// Runs after "ng build". Adds the files GitHub Pages and search engines expect.
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const site = join(root, 'dist/portfolio/browser');
const siteUrl = readFileSync(join(root, 'src/app/core/content.ts'), 'utf8').match(/siteUrl = '([^']+)'/)[1];
const { routes } = JSON.parse(readFileSync(join(root, 'dist/portfolio/prerendered-routes.json'), 'utf8'));
const base = readFileSync(join(site, 'index.html'), 'utf8').match(/<base href="([^"]*)"/)[1].replace(/\/$/, '');

// GitHub Pages serves 404.html for unknown addresses. This copy starts the app, which shows the "not found" page.
copyFileSync(join(site, 'index.csr.html'), join(site, '404.html'));

const urls = Object.keys(routes)
  .map((route) => (base && route.startsWith(base) ? route.slice(base.length) || '/' : route))
  .map((route) => siteUrl + (route === '/' ? '/' : `${route}/`));
writeFileSync(
  join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((url) => `  <url><loc>${url}</loc></url>`)
    .join('\n')}\n</urlset>\n`,
);
writeFileSync(join(site, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
console.log(`Ready to publish: ${urls.length} pages, 404.html, sitemap.xml and robots.txt`);
