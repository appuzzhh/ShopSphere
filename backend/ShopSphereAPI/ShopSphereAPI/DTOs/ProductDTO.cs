using System.ComponentModel.DataAnnotations;

namespace ShopSphereAPI.DTOs
{
    public class ProductDTO
    {
        [Required(ErrorMessage = "Product name is required.")]
        [StringLength(100, ErrorMessage = "Product name cannot exceed 100 characters.")]
        public string Name { get; set; } = "";

        [Required(ErrorMessage = "Price is required.")]
        [Range(1, 1000000, ErrorMessage = "Price must be greater than 0.")]
        public decimal Price { get; set; }

        [Required(ErrorMessage = "Category is required.")]
        public string Category { get; set; } = "";

        [Required(ErrorMessage = "Image URL is required.")]
        [Url(ErrorMessage = "Invalid Image URL.")]
        public string ImageUrl { get; set; } = "";
    }
}