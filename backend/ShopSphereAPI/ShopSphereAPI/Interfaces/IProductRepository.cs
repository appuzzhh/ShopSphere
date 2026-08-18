using ShopSphereAPI.Models;

namespace ShopSphereAPI.Interfaces
{
    public interface IProductRepository
    {
        List<Product> GetAll();

        Product? GetById(int id);

        Product Add(Product product);

        void Update(Product product);

        void Delete(Product product);

        List<Product> Search(string keyword);

        List<Product> GetPaged(int page, int pageSize);
    }
}