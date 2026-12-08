using Microsoft.AspNetCore.DataProtection.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using PortfolioApi.Models;

namespace PortfolioApi.Data;

public class PortfolioDbContext : IdentityDbContext, IDataProtectionKeyContext
{
    public PortfolioDbContext(DbContextOptions<PortfolioDbContext> options) : base(options)
    {
    }

    public DbSet<Project> Projects => Set<Project>();
    public DbSet<Blogpost> Blogposts => Set<Blogpost>();

    // Hier bewaart Data Protection de sleutels waarmee de cookies versleuteld worden.
    public DbSet<DataProtectionKey> DataProtectionKeys => Set<DataProtectionKey>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<IdentityRole>().HasData(
    new IdentityRole { Id = "1", Name = "Gast", NormalizedName = "GAST", ConcurrencyStamp = "1" },
    new IdentityRole { Id = "2", Name = "Editor", NormalizedName = "EDITOR", ConcurrencyStamp = "2" },
    new IdentityRole { Id = "3", Name = "Admin", NormalizedName = "ADMIN", ConcurrencyStamp = "3" });
    }
}