using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using SuveenRam.Portfolio.Api.Contact;

namespace SuveenRam.Portfolio.Api.Controllers;

[ApiController]
[Route("api/contact")]
public sealed class ContactController(IEmailSender email, ILogger<ContactController> logger) : ControllerBase
{
    /// <summary>Emails a message from the contact form. Answers 202 once the email provider has accepted it.</summary>
    [HttpPost]
    [EnableRateLimiting(RateLimits.Contact)]
    [RequestSizeLimit(32 * 1024)]
    public async Task<IActionResult> Send(ContactRequest request, CancellationToken cancellationToken)
    {
        if (!string.IsNullOrWhiteSpace(request.Website))
        {
            // A bot filled in the hidden field. Answer as if it worked and send nothing.
            logger.LogInformation("Contact message dropped: the hidden field was filled in.");
            return Accepted();
        }

        if (!email.IsConfigured)
        {
            return Problem(
                statusCode: StatusCodes.Status503ServiceUnavailable,
                title: "Email is not set up",
                detail: "This form can’t send email yet.");
        }

        var name = OneLine(request.Name);
        var message = new EmailMessage(
            Subject: $"Portfolio message from {name}",
            Body: $"{request.Message.Trim()}\n\n{name}\n{request.Email}",
            ReplyTo: request.Email);

        try
        {
            await email.SendAsync(message, cancellationToken);
        }
        catch (Exception exception) when (!cancellationToken.IsCancellationRequested)
        {
            logger.LogError(exception, "The email provider did not accept a contact message.");
            return Problem(
                statusCode: StatusCodes.Status502BadGateway,
                title: "Message not sent",
                detail: "The message could not be sent.");
        }

        return Accepted();
    }

    /// <summary>Line breaks in a name could otherwise add extra headers to the email.</summary>
    private static string OneLine(string value) =>
        string.Concat(value.Select(c => char.IsControl(c) ? ' ' : c)).Trim();
}
