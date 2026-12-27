import cases from '@shared/payroll-cases.json';
import { calculatePay } from './payroll';

describe('calculatePay', () => {
  for (const c of cases) {
    it(c.name, () => {
      const { days, ...totals } = calculatePay(c.input);
      expect(totals).toEqual(c.expected);
      const worked = c.input.hours.reduce((a, b) => a + b, 0);
      const split = days.reduce((a, d) => a + d.regular + d.overtime + d.doubleTime, 0);
      expect(split).toBeCloseTo(worked);
    });
  }
});
