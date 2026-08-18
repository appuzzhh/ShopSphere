using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopSphereAPI.Data;
using ShopSphereAPI.DTOs;

namespace ShopSphereAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class DashboardController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly ILogger<DashboardController> _logger;

        public DashboardController(
            AppDbContext context,
            ILogger<DashboardController> logger)
        {
            _context = context;
            _logger = logger;
        }

        [HttpGet("stats")]
        public IActionResult GetStats()
        {
            _logger.LogInformation("Fetching dashboard statistics.");

            var stats = new DashboardStatsDTO
            {
                TotalUsers = _context.Users.Count(),

                TotalProducts = _context.Products.Count(),

                TotalOrders = _context.Orders.Count(),

                TotalRevenue = _context.Orders.Sum(o => o.TotalAmount)
            };

            return Ok(stats);
        }
    }
}