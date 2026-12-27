using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;
using SuveenRam.Portfolio.Api;
using SuveenRam.Portfolio.Api.Contact;
using SuveenRam.Portfolio.Api.Content;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddProblemDetails();
builder.Services.AddHealthChecks();
builder.Services.AddSingleton<PortfolioStore>();
builder.Services.AddEmail(builder.Configuration);

// Only the sites listed under Cors:AllowedOrigins may call this API from a browser.
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(options => options.AddDefaultPolicy(policy => policy
    .WithOrigins(allowedOrigins)
    .WithMethods("GET", "POST")
    .WithHeaders("Content-Type")));

builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.OnRejected = async (context, cancellationToken) =>
        await Results.Problem(
                statusCode: StatusCodes.Status429TooManyRequests,
                title: "Too many requests",
                detail: "Too many requests from your connection. Try again in a few minutes.")
            .ExecuteAsync(context.HttpContext);

    options.AddPolicy(RateLimits.Contact, context => PerVisitor(context, permits: 5, TimeSpan.FromMinutes(10)));
    options.AddPolicy(RateLimits.Calculator, context => PerVisitor(context, permits: 60, TimeSpan.FromMinutes(1)));
});

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();

if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
    app.UseHttpsRedirection();
}

app.Use(async (context, next) =>
{
    context.Response.Headers.XContentTypeOptions = "nosniff";
    context.Response.Headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
    await next();
});

// Optional: copy the Angular build into wwwroot and this one app serves the site as well (IIS, Azure).
app.UseDefaultFiles();
app.UseStaticFiles();

app.UseRouting();
app.UseCors();
app.UseRateLimiter();

app.MapControllers();
app.MapHealthChecks("/health");

app.Run();

static RateLimitPartition<string> PerVisitor(HttpContext context, int permits, TimeSpan window) =>
    RateLimitPartition.GetFixedWindowLimiter(
        context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = permits, Window = window });
