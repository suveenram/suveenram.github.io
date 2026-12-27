/**
 * California weekly gross pay, simplified.
 *
 * Covered: daily overtime, weekly overtime, the seventh consecutive day, and
 * the one-hour premium for a missed meal break. Source: California DIR,
 * https://www.dir.ca.gov/dlse/faq_overtime.htm and faq_mealperiods.htm
 *
 * The same rules exist in C# in /api/Payroll/CaliforniaPayCalculator.cs, and
 * both are checked against /shared/payroll-cases.json.
 */
export interface PayInput {
  /** Dollars per hour. */
  hourlyRate: number;
  /** Seven values, first day of the workweek to the last. */
  hours: number[];
  /** Day indexes (0 to 6) where a required meal break was missed. */
  missedMeals: number[];
}

export interface DaySplit {
  regular: number;
  overtime: number;
  doubleTime: number;
}

export interface PayResult {
  days: DaySplit[];
  regularHours: number;
  overtimeHours: number;
  doubleTimeHours: number;
  premiumHours: number;
  regularPay: number;
  overtimePay: number;
  doubleTimePay: number;
  premiumPay: number;
  grossPay: number;
}

const WEEKLY_LIMIT = 40;

export function calculatePay(input: PayInput): PayResult {
  const { hours } = input;
  const workedAllSeven = hours.length === 7 && hours.every((h) => h > 0);
  let regularSoFar = 0;

  const days = hours.map((worked, day): DaySplit => {
    if (workedAllSeven && day === 6) {
      return { regular: 0, overtime: Math.min(worked, 8), doubleTime: Math.max(worked - 8, 0) };
    }

    const withinDay = Math.min(worked, 8);
    const regular = Math.min(withinDay, Math.max(WEEKLY_LIMIT - regularSoFar, 0));
    regularSoFar += regular;

    return {
      regular,
      // Hours 9 to 12, plus any normal hours that went past 40 for the week.
      overtime: Math.min(Math.max(worked - 8, 0), 4) + (withinDay - regular),
      doubleTime: Math.max(worked - 12, 0),
    };
  });

  const sum = (key: keyof DaySplit) => days.reduce((total, d) => total + d[key], 0);
  const regularHours = sum('regular');
  const overtimeHours = sum('overtime');
  const doubleTimeHours = sum('doubleTime');
  const premiumHours = new Set(input.missedMeals.filter((d) => (hours[d] ?? 0) > 5)).size;

  const regularCents = toCents(input.hourlyRate, regularHours, 10);
  const overtimeCents = toCents(input.hourlyRate, overtimeHours, 15);
  const doubleTimeCents = toCents(input.hourlyRate, doubleTimeHours, 20);
  const premiumCents = toCents(input.hourlyRate, premiumHours, 10);

  return {
    days,
    regularHours,
    overtimeHours,
    doubleTimeHours,
    premiumHours,
    regularPay: regularCents / 100,
    overtimePay: overtimeCents / 100,
    doubleTimePay: doubleTimeCents / 100,
    premiumPay: premiumCents / 100,
    grossPay: (regularCents + overtimeCents + doubleTimeCents + premiumCents) / 100,
  };
}

/** Whole-number arithmetic, so 0.1 + 0.2 problems never reach a pay stub. */
function toCents(rate: number, hours: number, multiplierTimesTen: number): number {
  const rateCents = Math.round(rate * 100);
  const hoursHundredths = Math.round(hours * 100);
  return Math.floor((rateCents * hoursHundredths * multiplierTimesTen + 500) / 1000);
}
