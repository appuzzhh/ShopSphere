using ShopSphereAPI.Data;
using ShopSphereAPI.Interfaces;
using ShopSphereAPI.Models;

namespace ShopSphereAPI.Repositories
{
    public class ProductRepository : IProductRepository
    {
        private readonly AppDbContext _context;

        public ProductRepository(AppDbContext context)
        {
            _context = context;
        }

        public List<Product> GetAll()
        {
            return _context.Products.ToList();
        }

        public Product? GetById(int id)
        {
            return _context.Products.Find(id);
        }

        public Product Add(Product product)
        {
            _context.Products.Add(product);
            _context.SaveChanges();

            return product;
        }

        public void Update(Product product)
        {
            _context.Products.Update(product);
            _context.SaveChanges();
        }

        public void Delete(Product product)
        {
            _context.Products.Remove(product);
            _context.SaveChanges();
        }
        public List<Product> Search(string keyword)
{
    return _context.Products
        .Where(p =>
            p.Name.Contains(keyword) ||
            p.Category.Contains(keyword))
        .ToList();
}

public List<Product> GetPaged(int page, int pageSize)
{
    return _context.Products
        .OrderBy(p => p.Id)
        .Skip((page - 1) * pageSize)
        .Take(pageSize)
        .ToList();
}
    }
}