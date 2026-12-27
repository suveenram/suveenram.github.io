import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { InvoiceLine, Ledger, Rule, matchLine } from '../core/invoice-match';

type Case = 'new-line' | 'all' | 'new-supplier' | 'nothing' | 'twice';

const LINES: InvoiceLine[] = [
  { itemNo: '1120', original: 'Stålplade 2 mm', english: 'Steel plate 2 mm', amount: 1840 },
  { original: 'Svejsetråd 1,0 mm', english: 'Welding wire 1.0 mm', amount: 620 },
  { original: 'Leje af lift, uge 48', english: 'Lift rental, week 48', amount: 2400 },
  { original: 'Arbejdshandsker', english: 'Work gloves', amount: 385 },
  { original: 'Fragt', english: 'Freight', amount: 450 },
  { original: 'Miljøbidrag', english: 'Environmental fee', amount: 75 },
];

const LEDGER: Ledger = {
  items: [
    { no: '1120', name: 'Steel plate' },
    { no: '1345', name: 'Welding wire' },
  ],
  past: [
    { text: 'Lift rental, week 47', account: '6220 Equipment rental' },
    { text: 'Work gloves', account: '6450 Consumables' },
  ],
  keywords: [{ word: 'Freight', account: '5710 Freight' }],
  defaultAccount: '8990 Miscellaneous',
};

const EMPTY: Ledger = { items: [], past: [], keywords: [], defaultAccount: null };

const REASONS: Record<Rule, { ink: string; text: string }> = {
  'item-number': { ink: 'teal', text: 'Same item number' },
  past: { ink: 'teal', text: 'Same line on a past invoice' },
  'item-name': { ink: 'violet', text: 'Item name found in the text' },
  similar: { ink: 'violet', text: 'Similar to a past line' },
  keyword: { ink: 'violet', text: 'Keyword' },
  default: { ink: 'rose', text: 'Default account, please check' },
  none: { ink: 'hole', text: 'Left for the approver' },
};

/** One sample invoice, five situations. The lines are really matched, by core/invoice-match.ts. */
@Component({
  selector: 'app-invoice-match',
  imports: [DecimalPipe],
  templateUrl: './invoice-match.html',
  styleUrl: './invoice-match.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvoiceMatch {
  protected readonly cases: { id: Case; name: string }[] = [
    { id: 'new-line', name: 'One line is new' },
    { id: 'all', name: 'Every line matches' },
    { id: 'new-supplier', name: 'New supplier' },
    { id: 'nothing', name: 'Nothing fits' },
    { id: 'twice', name: 'Sent twice' },
  ];
  protected readonly chosen = signal<Case>('new-line');
  protected readonly corrected = signal(false);
  protected readonly net = LINES.reduce((sum, line) => sum + line.amount, 0);

  protected readonly rows = computed(() => {
    const ledger = this.ledger(this.chosen());
    return LINES.map((line) => {
      const booking = matchLine(line, ledger);
      return { ...line, account: booking.account || 'No line created', rule: booking.rule, ...REASONS[booking.rule] };
    });
  });

  protected readonly stopped = computed(() => this.chosen() === 'twice');

  protected readonly draft = computed(() => {
    switch (this.chosen()) {
      case 'twice':
        return { title: 'No draft created', vendor: 'This invoice is already in the books' };
      case 'new-supplier':
        return { title: 'Draft purchase invoice', vendor: 'Vendor: unknown supplier, please choose' };
      case 'nothing':
        return { title: 'Draft purchase invoice', vendor: 'Header only' };
      default:
        return { title: 'Draft purchase invoice', vendor: 'Vendor: Sample Supplier ApS' };
    }
  });

  protected readonly mail = computed(() => {
    const matched = this.rows().filter((row) => row.rule !== 'default' && row.rule !== 'none').length;
    const score = `${matched} of ${LINES.length} lines matched.`;
    switch (this.chosen()) {
      case 'all':
        return this.corrected()
          ? 'The next invoice remembers your correction, so every line matched. Compare it with the PDF, then post it.'
          : 'Every line matched. Compare the draft with the PDF, then post it.';
      case 'new-supplier':
        return `This supplier isn’t in Business Central yet. ${score} Choose or create the vendor before you post.`;
      case 'nothing':
        return 'No line could be matched, so the draft has only its header. Add the lines from the attached PDF.';
      case 'twice':
        return 'The same supplier and invoice number were found on an earlier purchase invoice. Nothing was created.';
      default:
        return `${score} “Environmental fee” is new, so it went to the default account. Please check it.`;
    }
  });

  protected choose(id: Case): void {
    this.corrected.set(false);
    this.chosen.set(id);
  }

  /** What Finance does in real life: fix the account once, and the next invoice knows it. */
  protected correct(): void {
    this.corrected.set(true);
    this.chosen.set('all');
  }

  private ledger(id: Case): Ledger {
    if (id === 'nothing') return EMPTY;
    if (id !== 'all') return LEDGER;
    return { ...LEDGER, past: [...LEDGER.past, { text: 'Environmental fee', account: '6480 Environmental fees' }] };
  }
}
