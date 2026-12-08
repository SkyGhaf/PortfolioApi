using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace PortfolioApi.Controllers;

[ApiController]
[Route("api/security")]
public class SecurityController(IAntiforgery antiforgery) : ControllerBase
{
    // GET /api/security/csrf: zet een antiforgery-cookie en geef het bijbehorende token terug.
    // React stuurt dit token mee bij elke POST, PUT en DELETE.
    [AllowAnonymous]
    [HttpGet("csrf")]
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public IActionResult Csrf() => Ok(new
    {
        token = antiforgery.GetAndStoreTokens(HttpContext).RequestToken
    });
}