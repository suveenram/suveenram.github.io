import { InvoiceLine, Ledger, matchLine } from './invoice-match';

const ledger: Ledger = {
  items: [{ no: '1120', name: 'Steel plate' }],
  past: [
    { text: 'Lift rental, week 47', account: '6220' },
    { text: 'Welding gas', account: '6450' },
  ],
  keywords: [{ word: 'Freight', account: '5710' }],
  defaultAccount: '8990',
};
const line = (english: string, itemNo?: string): InvoiceLine => ({ original: '', english, itemNo, amount: 1 });

describe('matchLine', () => {
  it('prefers the item number over everything else', () => {
    expect(matchLine(line('Freight', '1120'), ledger).rule).toBe('item-number');
  });
  it('then the same text on a past invoice, ignoring case', () => {
    expect(matchLine(line('welding GAS'), ledger)).toEqual({ account: '6450', rule: 'past' });
  });
  it('then an item name inside the text', () => {
    expect(matchLine(line('Steel plate 2 mm, cut'), ledger).rule).toBe('item-name');
  });
  it('then a similar past line', () => {
    expect(matchLine(line('Lift rental, week 48'), ledger)).toEqual({ account: '6220', rule: 'similar' });
  });
  it('then a keyword', () => {
    expect(matchLine(line('Freight to site'), ledger)).toEqual({ account: '5710', rule: 'keyword' });
  });
  it('then the default account, or nothing when there is none', () => {
    expect(matchLine(line('Environmental fee'), ledger)).toEqual({ account: '8990', rule: 'default' });
    expect(matchLine(line('Environmental fee'), { ...ledger, defaultAccount: null }).rule).toBe('none');
  });
});
