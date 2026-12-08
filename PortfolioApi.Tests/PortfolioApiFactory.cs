using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Hosting;
using PortfolioApi.Data;
using System.Net.Http.Json;
using System.Security.Claims;
using System.Text.Json;

namespace PortfolioApi.Tests;

public class PortfolioApiFactory : WebApplicationFactory<Program>
{
    private readonly string databaseFile = Path.Combine(Path.GetTempPath(), $"portfolio-test-{Guid.NewGuid():N}.db");

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.UseSetting("ConnectionStrings:Portfolio", "Host=unused-in-tests");
        builder.ConfigureServices(services =>
        {
            services.RemoveAll<DbContextOptions<PortfolioDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<PortfolioDbContext>>();
            services.AddDbContext<PortfolioDbContext>(options => options.UseSqlite($"Data Source={databaseFile};Pooling=False"));
        });
    }

    protected override IHost CreateHost(IHostBuilder builder)
    {
        var host = base.CreateHost(builder);

        using var scope = host.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<PortfolioDbContext>();
        db.Database.EnsureCreated();

        return host;
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        if (disposing && File.Exists(databaseFile))
            File.Delete(databaseFile);
    }

    public async Task<HttpClient> MaakClientAsync(string? rol = null, bool magVerwijderen = false)
    {
        // HTTPS, omdat de cookies buiten Development alleen over HTTPS verstuurd worden.
        var client = CreateClient(new WebApplicationFactoryClientOptions { BaseAddress = new Uri("https://localhost") });
        await ZetCsrfTokenAsync(client);
        if (rol is null)
            return client;

        var email = $"{Guid.NewGuid()}@test.nl";
        var password = "Test123!";
        await client.PostAsJsonAsync("/api/auth/register", new { email, password });

        if (rol != "Gast" || magVerwijderen)
        {
            using var scope = Services.CreateScope();
            var userManager = scope.ServiceProvider.GetRequiredService<UserManager<IdentityUser>>();
            var user = await userManager.FindByEmailAsync(email);

            if (rol != "Gast")
                await userManager.AddToRoleAsync(user!, rol);

            if (magVerwijderen)
                await userManager.AddClaimAsync(user!, new Claim("MagVerwijderen", "ja"));
        }

        await client.PostAsJsonAsync("/api/auth/login", new { email, password });

        // Het CSRF-token hoort bij de ingelogde gebruiker, dus na het inloggen is een nieuw token nodig.
        await ZetCsrfTokenAsync(client);
        return client;
    }

    // Haal een CSRF-token op en stuur het voortaan mee in de header X-CSRF-TOKEN, net als React.
    private static async Task ZetCsrfTokenAsync(HttpClient client)
    {
        var csrf = await client.GetFromJsonAsync<JsonElement>("/api/security/csrf");
        client.DefaultRequestHeaders.Remove("X-CSRF-TOKEN");
        client.DefaultRequestHeaders.Add("X-CSRF-TOKEN", csrf.GetProperty("token").GetString());
    }
}