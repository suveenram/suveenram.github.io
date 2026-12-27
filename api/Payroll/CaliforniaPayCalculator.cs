namespace SuveenRam.Portfolio.Api.Payroll;

/// <summary>
/// California weekly gross pay, simplified.
/// <para>
/// Covered: daily overtime, weekly overtime, the seventh consecutive day, and the
/// one-hour premium for a missed meal break. Source: California DIR,
/// https://www.dir.ca.gov/dlse/faq_overtime.htm and faq_mealperiods.htm
/// </para>
/// The Angular site has the same rules in client/src/app/core/payroll.ts. Both are
/// checked against shared/payroll-cases.json.
/// </summary>
public static class CaliforniaPayCalculator
{
    private const decimal DailyLimit = 8m;
    private const decimal DoubleTimeAfter = 12m;
    private const decimal WeeklyLimit = 40m;
    private const decimal MealRequiredAfter = 5m;

    public static PayResult Calculate(PayRequest request)
    {
        var workedAllSeven = request.Hours.Length == 7 && request.Hours.All(h => h > 0);
        var days = new List<DaySplit>(request.Hours.Length);
        var regularSoFar = 0m;

        for (var day = 0; day < request.Hours.Length; day++)
        {
            var worked = request.Hours[day];

            if (workedAllSeven && day == 6)
            {
                days.Add(new DaySplit(0, Math.Min(worked, DailyLimit), Math.Max(worked - DailyLimit, 0)));
                continue;
            }

            var withinDay = Math.Min(worked, DailyLimit);
            var regular = Math.Min(withinDay, Math.Max(WeeklyLimit - regularSoFar, 0));
            regularSoFar += regular;

            // Hours 9 to 12, plus any normal hours that went past 40 for the week.
            var overtime = Math.Clamp(worked - DailyLimit, 0, DoubleTimeAfter - DailyLimit) + (withinDay - regular);
            days.Add(new DaySplit(regular, overtime, Math.Max(worked - DoubleTimeAfter, 0)));
        }

        var regularHours = days.Sum(d => d.Regular);
        var overtimeHours = days.Sum(d => d.Overtime);
        var doubleTimeHours = days.Sum(d => d.DoubleTime);
        var premiumHours = request.MissedMeals.Distinct().Count(d => request.Hours[d] > MealRequiredAfter);

        var regularPay = ToCents(regularHours * request.HourlyRate);
        var overtimePay = ToCents(overtimeHours * request.HourlyRate * 1.5m);
        var doubleTimePay = ToCents(doubleTimeHours * request.HourlyRate * 2m);
        var premiumPay = ToCents(premiumHours * request.HourlyRate);

        return new PayResult(
            days,
            regularHours,
            overtimeHours,
            doubleTimeHours,
            premiumHours,
            regularPay,
            overtimePay,
            doubleTimePay,
            premiumPay,
            regularPay + overtimePay + doubleTimePay + premiumPay);
    }

    private static decimal ToCents(decimal amount) => decimal.Round(amount, 2, MidpointRounding.AwayFromZero);
}
