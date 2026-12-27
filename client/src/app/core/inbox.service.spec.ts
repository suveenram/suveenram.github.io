import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import settings from '../../../public/email-settings.json';
import { ApiError } from './api.service';
import { InboxService, describeDevice, describeSource } from './inbox.service';

const visitor = { name: 'Asha', email: 'asha@example.com', message: 'Hello from a test', website: '' };
const accepted = { ok: true, status: 200, json: async () => ({ success: true }) };

async function inboxWith(config: object, answer: object = accepted) {
  const calls: Record<string, string>[] = [];
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (url === 'email-settings.json') return { ok: true, json: async () => config };
    calls.push(JSON.parse(init!.body as string));
    return answer;
  });
  const inbox = TestBed.inject(InboxService);
  await new Promise((done) => setTimeout(done));
  return { inbox, calls };
}

describe('InboxService', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('has settings of the right kind in public/email-settings.json', () => {
    expect(typeof settings.web3formsKey).toBe('string');
    expect(typeof settings.emailMeAboutVisits).toBe('boolean');
    expect(typeof settings.emailMeAboutResumeDownloads).toBe('boolean');
  });

  it('stays off without a key', async () => {
    const { inbox } = await inboxWith({ web3formsKey: ' ', emailMeAboutVisits: true });
    expect(inbox.available()).toBe(false);
    expect(inbox.tellsAboutVisitors()).toBe(false);
  });

  it('sends a contact message with the visitor as reply address', async () => {
    const { inbox, calls } = await inboxWith({ web3formsKey: 'key-1' });
    await inbox.sendMessage(visitor);
    expect(calls).toEqual([
      {
        access_key: 'key-1',
        subject: 'Portfolio message from Asha',
        from_name: 'Portfolio contact form',
        name: 'Asha',
        email: 'asha@example.com',
        message: 'Hello from a test',
      },
    ]);
  });

  it('sends nothing when the hidden field is filled in', async () => {
    const { inbox, calls } = await inboxWith({ web3formsKey: 'key-1' });
    await inbox.sendMessage({ ...visitor, website: 'spam' });
    expect(calls).toEqual([]);
  });

  it('reports a refused message', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const refused = { ok: false, status: 400, json: async () => ({ success: false, body: { message: 'Bad key' } }) };
    const { inbox } = await inboxWith({ web3formsKey: 'key-1' }, refused);
    await expect(inbox.sendMessage(visitor)).rejects.toBeInstanceOf(ApiError);
  });
});

describe('visitor details', () => {
  it('prefers the mark on the link, then the linking site', () => {
    expect(describeSource('naukri<b>', 'https://www.google.com/')).toBe('Your link marked "naukrib"');
    expect(describeSource(null, 'https://www.linkedin.com/feed/')).toBe('linkedin.com');
    expect(describeSource(null, '')).toContain('Not known');
  });
  it('names the device', () => {
    expect(describeDevice('Mozilla/5.0 (Linux; Android 16; K)')).toContain('Android');
    expect(describeDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X)')).toBe('iPhone');
    expect(describeDevice('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('Windows computer');
  });
});
