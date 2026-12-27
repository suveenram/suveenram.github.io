using System.Net;
using System.Net.Http.Headers;
using System.Net.Mail;
using Microsoft.Extensions.Options;

namespace SuveenRam.Portfolio.Api.Contact;

public sealed record EmailMessage(string Subject, string Body, string ReplyTo);

public interface IEmailSender
{
    /// <summary>False when no provider is set up. The form then offers plain email instead.</summary>
    bool IsConfigured { get; }

    Task SendAsync(EmailMessage message, CancellationToken cancellationToken);
}

/// <summary>Used until an email provider is chosen, so a message is never accepted and then lost.</summary>
public sealed class NoEmailSender : IEmailSender
{
    public bool IsConfigured => false;

    public Task SendAsync(EmailMessage message, CancellationToken cancellationToken) =>
        throw new InvalidOperationException("No email provider is configured.");
}

/// <summary>Any SMTP server, for example Gmail with an app password. Free Render services block SMTP ports.</summary>
public sealed class SmtpEmailSender(IOptions<EmailOptions> options) : IEmailSender
{
    private readonly EmailOptions _options = options.Value;

    public bool IsConfigured => _options is { To: not "", Smtp: { Username: not "", Password: not "" } };

    public async Task SendAsync(EmailMessage message, CancellationToken cancellationToken)
    {
        var from = _options.From is "" ? _options.Smtp.Username : _options.From;
        using var mail = new MailMessage(from, _options.To, message.Subject, message.Body);
        mail.ReplyToList.Add(message.ReplyTo);

        using var client = new SmtpClient(_options.Smtp.Host, _options.Smtp.Port)
        {
            EnableSsl = true,
            Credentials = new NetworkCredential(_options.Smtp.Username, _options.Smtp.Password),
        };
        await client.SendMailAsync(mail, cancellationToken);
    }
}

/// <summary>Resend sends over HTTPS, so it works on hosts that block SMTP.</summary>
public sealed class ResendEmailSender(HttpClient http, IOptions<EmailOptions> options) : IEmailSender
{
    private readonly EmailOptions _options = options.Value;

    public bool IsConfigured => _options is { To: not "", ResendApiKey: not "" };

    public async Task SendAsync(EmailMessage message, CancellationToken cancellationToken)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, "emails")
        {
            Content = JsonContent.Create(new Dictionary<string, object>
            {
                ["from"] = _options.From is "" ? "Portfolio <onboarding@resend.dev>" : _options.From,
                ["to"] = new[] { _options.To },
                ["reply_to"] = message.ReplyTo,
                ["subject"] = message.Subject,
                ["text"] = message.Body,
            }),
        };
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", _options.ResendApiKey);

        using var response = await http.SendAsync(request, cancellationToken);
        response.EnsureSuccessStatusCode();
    }
}

public static class EmailServices
{
    public static IServiceCollection AddEmail(this IServiceCollection services, IConfiguration configuration)
    {
        var section = configuration.GetSection(EmailOptions.Section);
        services.Configure<EmailOptions>(section);

        var provider = section[nameof(EmailOptions.Provider)] ?? "None";
        switch (provider.Trim().ToLowerInvariant())
        {
            case "smtp":
                services.AddSingleton<IEmailSender, SmtpEmailSender>();
                break;
            case "resend":
                services.AddHttpClient<IEmailSender, ResendEmailSender>(http =>
                {
                    http.BaseAddress = new Uri(section["ResendBaseUrl"] ?? "https://api.resend.com/");
                    http.Timeout = TimeSpan.FromSeconds(20);
                });
                break;
            case "none" or "":
                services.AddSingleton<IEmailSender, NoEmailSender>();
                break;
            default:
                throw new InvalidOperationException($"Email:Provider is \"{provider}\". Use None, Smtp or Resend.");
        }

        return services;
    }
}
