/**
 * Books each line of a supplier invoice, in a fixed order. The first rule that fits wins.
 * A small version of the order used in the Power Automate solution, with sample data.
 */
export interface InvoiceLine {
  itemNo?: string;
  original: string;
  english: string;
  amount: number;
}

export interface Ledger {
  items: { no: string; name: string }[];
  /** Lines on invoices that a person has already checked and posted. */
  past: { text: string; account: string }[];
  keywords: { word: string; account: string }[];
  defaultAccount: string | null;
}

export type Rule = 'item-number' | 'past' | 'item-name' | 'similar' | 'keyword' | 'default' | 'none';

export interface Booking {
  account: string;
  rule: Rule;
}

export function matchLine(line: InvoiceLine, ledger: Ledger): Booking {
  const text = normalize(line.english);

  const byNumber = ledger.items.find((item) => item.no === line.itemNo);
  if (byNumber) return { account: itemLabel(byNumber), rule: 'item-number' };

  const same = ledger.past.find((p) => normalize(p.text) === text);
  if (same) return { account: same.account, rule: 'past' };

  const byName = ledger.items.find((item) => text.includes(normalize(item.name)));
  if (byName) return { account: itemLabel(byName), rule: 'item-name' };

  const similar = ledger.past.find((p) => sharedWords(text, normalize(p.text)) >= 0.6);
  if (similar) return { account: similar.account, rule: 'similar' };

  const keyword = ledger.keywords.find((k) => text.split(' ').includes(normalize(k.word)));
  if (keyword) return { account: keyword.account, rule: 'keyword' };

  return ledger.defaultAccount
    ? { account: ledger.defaultAccount, rule: 'default' }
    : { account: '', rule: 'none' };
}

const itemLabel = (item: { no: string; name: string }) => `Item ${item.no}, ${item.name}`;

const normalize = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}.]+/gu, ' ')
    .trim();

/** How many of the line's words also appear in the past line, from 0 to 1. */
function sharedWords(line: string, past: string): number {
  const words = line.split(' ');
  const known = new Set(past.split(' '));
  return words.filter((word) => known.has(word)).length / words.length;
}
