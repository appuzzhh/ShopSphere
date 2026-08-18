using System.ComponentModel.DataAnnotations;

namespace ShopSphereAPI.DTOs
{
    public class OrderDTO
    {
        [Required]
        public int UserId { get; set; }

        [Required(ErrorMessage = "Customer name is required.")]
        public string CustomerName { get; set; } = "";

        [Required(ErrorMessage = "Address is required.")]
        public string Address { get; set; } = "";

        [Required(ErrorMessage = "Phone number is required.")]
        [Phone(ErrorMessage = "Invalid phone number.")]
        public string Phone { get; set; } = "";

        [Required(ErrorMessage = "Product name is required.")]
        public string ProductName { get; set; } = "";

        [Range(1, 1000000, ErrorMessage = "Price must be greater than 0.")]
        public decimal Price { get; set; }

        [Range(1, 100, ErrorMessage = "Quantity must be at least 1.")]
        public int Quantity { get; set; }

        [Range(1, 10000000, ErrorMessage = "Total amount must be greater than 0.")]
        public decimal TotalAmount { get; set; }

        public string Status { get; set; } = "Pending";
    }
}