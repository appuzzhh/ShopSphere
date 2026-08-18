using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopSphereAPI.DTOs;
using ShopSphereAPI.Interfaces;
using ShopSphereAPI.Models;

namespace ShopSphereAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OrdersController : ControllerBase
    {
        private readonly IOrderRepository _repository;
        private readonly ILogger<OrdersController> _logger;

        public OrdersController(
            IOrderRepository repository,
            ILogger<OrdersController> logger)
        {
            _repository = repository;
            _logger = logger;
        }

        // ===========================
        // GET ALL ORDERS
        // ===========================
        [Authorize(Roles = "Admin")]
        [HttpGet]
        public IActionResult GetOrders()
        {
            _logger.LogInformation("Fetching all orders.");

            return Ok(new ApiResponse<List<Order>>(
                true,
                "Orders fetched successfully.",
                _repository.GetAll()
            ));
        }

        // ===========================
        // GET USER ORDERS
        // ===========================
        [HttpGet("user/{userId}")]
        public IActionResult GetOrdersByUser(int userId)
        {
            _logger.LogInformation("Fetching orders for user {UserId}", userId);

            return Ok(new ApiResponse<List<Order>>(
                true,
                "Orders fetched successfully.",
                _repository.GetByUser(userId)
            ));
        }

        // ===========================
        // GET ORDER BY ID
        // ===========================
        [HttpGet("{id}")]
        public IActionResult GetOrder(int id)
        {
            var order = _repository.GetById(id);

            if (order == null)
            {
                return NotFound(new ApiResponse<Order>(
                    false,
                    "Order not found.",
                    null
                ));
            }

            return Ok(new ApiResponse<Order>(
                true,
                "Order fetched successfully.",
                order
            ));
        }

        // ===========================
        // PLACE ORDER
        // ===========================
        [HttpPost]
        public IActionResult PlaceOrder([FromBody] Order order)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(new ApiResponse<object>(
                    false,
                    "Invalid order.",
                    ModelState
                ));
            }

            order.OrderDate = DateTime.Now;

            if (string.IsNullOrWhiteSpace(order.Status))
                order.Status = "Pending";

            _repository.Add(order);

            return Ok(new ApiResponse<Order>(
                true,
                "Order placed successfully.",
                order
            ));
        }

        // ===========================
        // UPDATE ORDER STATUS
        // ===========================
        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public IActionResult UpdateOrder(int id, [FromBody] Order updatedOrder)
        {
            var order = _repository.GetById(id);

            if (order == null)
            {
                return NotFound(new ApiResponse<object>(
                    false,
                    "Order not found.",
                    null
                ));
            }

            var allowedStatus = new[]
            {
                "Pending",
                "Packed",
                "Shipped",
                "Delivered"
            };

            if (!allowedStatus.Contains(updatedOrder.Status))
            {
                return BadRequest(new ApiResponse<object>(
                    false,
                    "Invalid order status.",
                    null
                ));
            }

            order.Status = updatedOrder.Status;

            _repository.Update(order);

            return Ok(new ApiResponse<Order>(
                true,
                "Order status updated successfully.",
                order
            ));
        }

        // ===========================
        // DELETE ORDER
        // ===========================
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public IActionResult DeleteOrder(int id)
        {
            var order = _repository.GetById(id);

            if (order == null)
            {
                return NotFound(new ApiResponse<object>(
                    false,
                    "Order not found.",
                    null
                ));
            }

            _repository.Delete(order);

            return Ok(new ApiResponse<object>(
                true,
                "Order deleted successfully.",
                null
            ));
        }
    }
}