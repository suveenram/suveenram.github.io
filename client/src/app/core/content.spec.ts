import { portfolio } from './content';

describe('portfolio.json', () => {
  const slugs = new Set([...portfolio.projects, ...portfolio.moreWork].map((p) => p.slug));

  it('only links skills and jobs to projects that exist', () => {
    const used = [
      ...portfolio.skills.flatMap((g) => g.items.flatMap((i) => i.usedIn)),
      ...portfolio.experience.flatMap((j) => j.projects),
    ];
    expect(used.filter((slug) => !slugs.has(slug))).toEqual([]);
  });
});
