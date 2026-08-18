using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopSphereAPI.DTOs;
using ShopSphereAPI.Interfaces;
using ShopSphereAPI.Models;

namespace ShopSphereAPI.Controllers
{
    [ApiController]
    [Route("products")]
    public class ProductsController : ControllerBase
    {
        private readonly IProductRepository _repository;
        private readonly ILogger<ProductsController> _logger;

        public ProductsController(
            IProductRepository repository,
            ILogger<ProductsController> logger)
        {
            _repository = repository;
            _logger = logger;
        }

        // ===========================
        // GET ALL PRODUCTS
        // ===========================
        [AllowAnonymous]
        [HttpGet]
        public IActionResult GetProducts()
        {
            _logger.LogInformation("Fetching all products.");

            return Ok(new ApiResponse<List<Product>>(
                true,
                "Products fetched successfully.",
                _repository.GetAll()
            ));
        }

        // ===========================
        // GET PRODUCT BY ID
        // ===========================
        [AllowAnonymous]
        [HttpGet("{id}")]
        public IActionResult GetProductById(int id)
        {
            _logger.LogInformation("Fetching product with ID {Id}", id);

            var product = _repository.GetById(id);

            if (product == null)
            {
                _logger.LogWarning("Product {Id} not found.", id);

                return NotFound(new ApiResponse<Product>(
                    false,
                    "Product not found.",
                    null
                ));
            }

            return Ok(new ApiResponse<Product>(
                true,
                "Product fetched successfully.",
                product
            ));
        }

        // ===========================
        // SEARCH PRODUCTS
        // ===========================
        [AllowAnonymous]
        [HttpGet("search")]
        public IActionResult SearchProducts([FromQuery] string keyword)
        {
            _logger.LogInformation("Searching products with keyword {Keyword}", keyword);

            if (string.IsNullOrWhiteSpace(keyword))
            {
                return BadRequest(new ApiResponse<string>(
                    false,
                    "Keyword is required.",
                    null
                ));
            }

            var products = _repository.Search(keyword);

            return Ok(new ApiResponse<List<Product>>(
                true,
                "Search completed successfully.",
                products
            ));
        }

        // ===========================
        // PAGINATION
        // ===========================
        [AllowAnonymous]
        [HttpGet("paged")]
        public IActionResult GetPagedProducts(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10)
        {
            _logger.LogInformation(
                "Fetching page {Page} with page size {PageSize}",
                page,
                pageSize);

            if (page <= 0 || pageSize <= 0)
            {
                return BadRequest(new ApiResponse<string>(
                    false,
                    "Page and PageSize must be greater than zero.",
                    null
                ));
            }

            var products = _repository.GetPaged(page, pageSize);

            return Ok(new ApiResponse<List<Product>>(
                true,
                "Products fetched successfully.",
                products
            ));
        }

        // ===========================
        // ADD PRODUCT
        // ===========================
        [Authorize(Roles = "Admin")]
        [HttpPost]
        public IActionResult AddProduct([FromBody] ProductDTO dto)
        {
            _logger.LogInformation("Adding product {Name}", dto.Name);

            if (!ModelState.IsValid)
            {
                return BadRequest(new ApiResponse<object>(
                    false,
                    "Invalid product data.",
                    ModelState
                ));
            }

            var product = new Product
            {
                Name = dto.Name,
                Price = dto.Price,
                Category = dto.Category,
                ImageUrl = dto.ImageUrl
            };

            _repository.Add(product);

            _logger.LogInformation("Product added successfully.");

            return Ok(new ApiResponse<Product>(
                true,
                "Product added successfully.",
                product
            ));
        }

        // ===========================
        // UPDATE PRODUCT
        // ===========================
        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public IActionResult UpdateProduct(int id, [FromBody] ProductDTO dto)
        {
            _logger.LogInformation("Updating product ID {Id}", id);

            if (!ModelState.IsValid)
            {
                return BadRequest(new ApiResponse<object>(
                    false,
                    "Invalid product data.",
                    ModelState
                ));
            }

            var product = _repository.GetById(id);

            if (product == null)
            {
                return NotFound(new ApiResponse<Product>(
                    false,
                    "Product not found.",
                    null
                ));
            }

            product.Name = dto.Name;
            product.Price = dto.Price;
            product.Category = dto.Category;
            product.ImageUrl = dto.ImageUrl;

            _repository.Update(product);

            _logger.LogInformation("Product updated successfully.");

            return Ok(new ApiResponse<Product>(
                true,
                "Product updated successfully.",
                product
            ));
        }

        // ===========================
        // DELETE PRODUCT
        // ===========================
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public IActionResult DeleteProduct(int id)
        {
            _logger.LogInformation("Deleting product ID {Id}", id);

            var product = _repository.GetById(id);

            if (product == null)
            {
                return NotFound(new ApiResponse<Product>(
                    false,
                    "Product not found.",
                    null
                ));
            }

            _repository.Delete(product);

            _logger.LogInformation("Product deleted successfully.");

            return Ok(new ApiResponse<object>(
                true,
                "Product deleted successfully.",
                null
            ));
        }
    }
}