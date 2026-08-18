namespace ShopSphereAPI.Models
{
    public class Order
    {
        public int Id { get; set; }

        public int UserId { get; set; }

        public string CustomerName { get; set; } = "";

        public string Address { get; set; } = "";

        public string Phone { get; set; } = "";

        public string ProductName { get; set; } = "";

        public decimal Price { get; set; }

        public int Quantity { get; set; }

        public decimal TotalAmount { get; set; }

        public DateTime OrderDate { get; set; } = DateTime.Now;

        public string Status { get; set; } = "Pending";

        public string PaymentMethod { get; set; } = "Cash on Delivery";

        public string PaymentStatus { get; set; } = "Pending";
    }
}