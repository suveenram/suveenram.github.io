using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using SuveenRam.Portfolio.Api.Payroll;

namespace SuveenRam.Portfolio.Api.Controllers;

[ApiController]
[Route("api/payroll")]
[EnableRateLimiting(RateLimits.Calculator)]
public sealed class PayrollController : ControllerBase
{
    /// <summary>Works out one week of gross pay under California overtime rules.</summary>
    [HttpPost("california")]
    public ActionResult<PayResult> Calculate(PayRequest request) => CaliforniaPayCalculator.Calculate(request);
}
