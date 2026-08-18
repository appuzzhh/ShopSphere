using ShopSphereAPI.Models;

namespace ShopSphereAPI.Interfaces
{
    public interface IUserRepository
    {
        List<User> GetAll();

        User? GetById(int id);

        User? GetByEmail(string email);

        User? Login(string email, string password);

        bool EmailExists(string email);

        User Add(User user);

        void Update(User user);

        void Delete(User user);
    }
}