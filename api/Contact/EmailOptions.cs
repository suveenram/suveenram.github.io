namespace SuveenRam.Portfolio.Api.Contact;

/// <summary>
/// The "Email" section of the configuration. Keep the address, the password and the API key
/// out of appsettings.json: use user secrets on your PC and environment variables on a server.
/// </summary>
public sealed class EmailOptions
{
    public const string Section = "Email";

    /// <summary>None, Smtp or Resend.</summary>
    public string Provider { get; init; } = "None";

    /// <summary>Where contact messages are delivered.</summary>
    public string To { get; init; } = "";

    public string From { get; init; } = "";

    public string ResendApiKey { get; init; } = "";

    public SmtpOptions Smtp { get; init; } = new();

    public sealed class SmtpOptions
    {
        public string Host { get; init; } = "smtp.gmail.com";
        public int Port { get; init; } = 587;
        public string Username { get; init; } = "";
        public string Password { get; init; } = "";
    }
}
