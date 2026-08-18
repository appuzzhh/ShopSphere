using ShopSphereAPI.Models;

namespace ShopSphereAPI.Interfaces
{
    public interface IOrderRepository
    {
        List<Order> GetAll();

        List<Order> GetByUser(int userId);

        Order? GetById(int id);

        Order Add(Order order);

        void Update(Order order);

        void Delete(Order order);
    }
}