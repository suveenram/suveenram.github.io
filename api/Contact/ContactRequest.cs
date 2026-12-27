using System.ComponentModel.DataAnnotations;

namespace SuveenRam.Portfolio.Api.Contact;

public sealed class ContactRequest
{
    [Required, StringLength(100)]
    public string Name { get; init; } = "";

    [Required, EmailAddress, StringLength(200)]
    public string Email { get; init; } = "";

    [Required, StringLength(4000, MinimumLength = 10)]
    public string Message { get; init; } = "";

    /// <summary>A hidden field on the form. People leave it empty, bots fill it in.</summary>
    public string? Website { get; init; }
}
