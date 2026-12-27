using System.ComponentModel.DataAnnotations;

namespace SuveenRam.Portfolio.Api.Payroll;

/// <summary>One workweek for one hourly, non-exempt employee.</summary>
public sealed class PayRequest : IValidatableObject
{
    public decimal HourlyRate { get; init; }

    /// <summary>Hours worked on each of the seven days, first day of the workweek to the last.</summary>
    [Required]
    public decimal[] Hours { get; init; } = [];

    /// <summary>Days (0 to 6) where a required meal break was missed.</summary>
    public int[] MissedMeals { get; init; } = [];

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (HourlyRate is < 0.01m or > 1000m)
        {
            yield return new ValidationResult("The hourly rate must be between 0.01 and 1,000.", [nameof(HourlyRate)]);
        }

        if (Hours.Length != 7)
        {
            yield return new ValidationResult("Send exactly seven daily values.", [nameof(Hours)]);
        }

        if (Hours.Any(h => h is < 0 or > 24))
        {
            yield return new ValidationResult("Each day must be between 0 and 24 hours.", [nameof(Hours)]);
        }

        if (MissedMeals.Any(d => d is < 0 or > 6))
        {
            yield return new ValidationResult("Days are numbered 0 to 6.", [nameof(MissedMeals)]);
        }
    }
}

public sealed record DaySplit(decimal Regular, decimal Overtime, decimal DoubleTime);

public sealed record PayResult(
    IReadOnlyList<DaySplit> Days,
    decimal RegularHours,
    decimal OvertimeHours,
    decimal DoubleTimeHours,
    int PremiumHours,
    decimal RegularPay,
    decimal OvertimePay,
    decimal DoubleTimePay,
    decimal PremiumPay,
    decimal GrossPay);
