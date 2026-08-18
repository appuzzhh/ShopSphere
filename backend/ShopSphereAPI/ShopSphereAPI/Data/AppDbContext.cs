using Microsoft.EntityFrameworkCore;
using ShopSphereAPI.Models;

namespace ShopSphereAPI.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        public DbSet<Product> Products { get; set; } = null!;

        public DbSet<Order> Orders { get; set; } = null!;

        public DbSet<User> Users { get; set; } = null!;

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Product Price
            modelBuilder.Entity<Product>(entity =>
            {
                entity.Property(e => e.Price)
                      .HasPrecision(18, 2);
            });

            // Order Price & Total
            modelBuilder.Entity<Order>(entity =>
            {
                entity.Property(e => e.Price)
                      .HasPrecision(18, 2);

                entity.Property(e => e.TotalAmount)
                      .HasPrecision(18, 2);
            });
        }
    }
}
