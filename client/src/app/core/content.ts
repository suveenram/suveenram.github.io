import data from '@shared/portfolio.json';

/** Everything the site says about Suveen lives in /shared/portfolio.json. Edit that file, not the templates. */
export interface Profile {
  name: string;
  role: string;
  location: string;
  email: string;
  /** Leave empty to keep the phone number off the page. */
  phone: string;
  linkedin: string;
  github: string;
  headline: string;
  intro: string;
  summary: string;
  resumes: { label: string; detail: string; file: string }[];
}

export interface PayRunStage {
  id: string;
  name: string;
  title: string;
  text: string;
  sheet: { title: string; rows: { label: string; value: string }[]; note: string };
}

export interface Project {
  slug: string;
  title: string;
  client: string;
  period: string;
  status: string;
  short: string;
  context: string;
  built: { title: string; text: string }[];
  howWeWorked: string;
  stack: string[];
}

export interface MoreWork {
  slug: string;
  title: string;
  text: string;
  stack: string[];
}

export interface SideProject {
  title: string;
  text: string;
  stack: string[];
  url: string;
}

export interface Job {
  role: string;
  company: string;
  location: string;
  from: string;
  to: string;
  points: string[];
  projects: string[];
}

export interface SkillGroup {
  group: string;
  items: { name: string; usedIn: string[] }[];
}

export interface Portfolio {
  profile: Profile;
  payRun: PayRunStage[];
  projects: Project[];
  moreWork: MoreWork[];
  sideProjects: SideProject[];
  experience: Job[];
  skills: SkillGroup[];
  certifications: { name: string; issuer: string; url: string }[];
  education: { name: string; place: string; years: string; result: string }[];
}

export const portfolio: Portfolio = data;

/** The public address of the site. Used for link previews on LinkedIn and for search engines. */
export const siteUrl = 'https://suveenram.github.io';

export function findProject(slug: string): Project | undefined {
  return portfolio.projects.find((p) => p.slug === slug);
}
