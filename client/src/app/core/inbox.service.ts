import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ApiError, ContactMessage } from './api.service';

export interface EmailSettings {
  web3formsKey: string;
  emailMeAboutVisits: boolean;
  emailMeAboutResumeDownloads: boolean;
}

const ENDPOINT = 'https://api.web3forms.com/submit';
/** Seconds the page has to be on screen before it counts as a visit. Keeps out bots and wrong clicks. */
const VISIT_SECONDS = 8;
const OWN_BROWSER = 'portfolio-own-browser';
const LAST_VISIT = 'portfolio-last-visit';

/**
 * Sends email to the site owner's inbox through Web3Forms: contact messages, visits and resume downloads.
 * Reads /email-settings.json when the page opens. With an empty key nothing is sent.
 */
@Injectable({ providedIn: 'root' })
export class InboxService {
  private readonly settings = signal<EmailSettings | null>(null);
  private readonly key = computed(() => this.settings()?.web3formsKey ?? '');
  private readonly reported = new Set<string>();
  private cameFrom = '';
  private firstPage = '';

  /** True once a key is set, so the contact form can send by itself. */
  readonly available = computed(() => this.key() !== '');
  /** True in a browser where the owner opened the site with ?me=yes. */
  readonly ownBrowser = signal(false);
  readonly tellsAboutVisitors = computed(
    () => this.available() && !!(this.settings()?.emailMeAboutVisits || this.settings()?.emailMeAboutResumeDownloads),
  );

  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      void this.start();
    }
  }

  async sendMessage({ name, email, message, website }: ContactMessage): Promise<void> {
    // Only a bot fills in the hidden field. Let it believe the message went out.
    if (website) return;
    await this.send({
      subject: `Portfolio message from ${name}`,
      from_name: 'Portfolio contact form',
      name,
      email,
      message,
    });
  }

  /** One email per file and action while the page stays open. Never gets in the way of the file itself. */
  resume(action: 'opened' | 'downloaded', label: string): void {
    const id = `${action} ${label}`;
    if (!this.settings()?.emailMeAboutResumeDownloads || this.reported.has(id)) return;
    this.reported.add(id);
    this.report(`Resume ${action}: ${label}`, { resume: label });
  }

  private async start(): Promise<void> {
    const query = new URLSearchParams(location.search);
    this.cameFrom = describeSource(query.get('from'), document.referrer);
    this.firstPage = location.pathname;

    const me = query.get('me');
    if (me === 'yes') store(OWN_BROWSER, 'yes');
    if (me === 'no') store(OWN_BROWSER, null);
    this.ownBrowser.set(read(OWN_BROWSER) === 'yes');

    try {
      const response = await fetch('email-settings.json', { cache: 'no-cache' });
      if (!response.ok) return;
      const settings: EmailSettings = await response.json();
      this.settings.set({ ...settings, web3formsKey: (settings.web3formsKey ?? '').trim() });
    } catch {
      return; // No settings or no network: the contact form falls back to the visitor's email app.
    }
    if (this.settings()?.emailMeAboutVisits) this.waitForVisit();
  }

  private waitForVisit(): void {
    const today = new Date().toDateString();
    if (!this.mayReport() || read(LAST_VISIT) === today) return;
    let seconds = 0;
    const timer = setInterval(() => {
      if (document.visibilityState !== 'visible' || ++seconds < VISIT_SECONDS) return;
      clearInterval(timer);
      store(LAST_VISIT, today);
      this.report('Someone visited your portfolio', { first_page: this.firstPage });
    }, 1000);
  }

  private mayReport(): boolean {
    return this.available() && !this.ownBrowser() && !navigator.webdriver && location.hostname !== 'localhost';
  }

  private report(subject: string, details: Record<string, string>): void {
    if (!this.mayReport()) return;
    this.send({
      subject,
      from_name: 'Portfolio website',
      ...details,
      came_from: this.cameFrom,
      time_in_india: new Date().toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      visitor_time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      device: describeDevice(navigator.userAgent),
      language: navigator.language,
    }).catch(() => undefined); // A missed notice is no reason to bother the visitor.
  }

  private async send(fields: Record<string, string>): Promise<void> {
    let response: Response;
    try {
      response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: this.key(), ...fields }),
        signal: AbortSignal.timeout(20_000),
      });
    } catch {
      throw new ApiError('The email service did not answer.');
    }
    const result = (await response.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
      body?: { message?: string };
    } | null;
    if (!response.ok || !result?.success) {
      console.warn('Web3Forms refused the email:', response.status, result?.body?.message ?? result?.message ?? '');
      throw new ApiError('The email service did not accept the message.');
    }
  }
}

/** ?from=naukri on a shared link wins over the address of the page that linked here. */
export function describeSource(tag: string | null, referrer: string): string {
  const clean = (tag ?? '')
    .replace(/[^\w .-]/g, '')
    .slice(0, 40)
    .trim();
  if (clean) return `Your link marked "${clean}"`;
  try {
    return new URL(referrer).hostname.replace(/^www\./, '');
  } catch {
    return 'Not known (typed, bookmarked or opened from an app)';
  }
}

export function describeDevice(agent: string): string {
  const systems: [RegExp, string][] = [
    [/iPhone/, 'iPhone'],
    [/iPad/, 'iPad'],
    [/Android/, 'Android phone or tablet'],
    [/Windows/, 'Windows computer'],
    [/Mac OS X/, 'Mac'],
    [/Linux|CrOS/, 'Linux or Chromebook'],
  ];
  return systems.find(([pattern]) => pattern.test(agent))?.[1] ?? 'Not known';
}

function read(name: string): string | null {
  try {
    return localStorage.getItem(name);
  } catch {
    return null;
  }
}

function store(name: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(name);
    else localStorage.setItem(name, value);
  } catch {
    // Storage is switched off: nothing to remember.
  }
}
