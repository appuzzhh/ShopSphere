using ShopSphereAPI.Data;
using ShopSphereAPI.Interfaces;
using ShopSphereAPI.Models;

namespace ShopSphereAPI.Repositories
{
    public class UserRepository : IUserRepository
    {
        private readonly AppDbContext _context;

        public UserRepository(AppDbContext context)
        {
            _context = context;
        }

        public List<User> GetAll()
        {
            return _context.Users.ToList();
        }

        public User? GetById(int id)
        {
            return _context.Users.Find(id);
        }

        public User? GetByEmail(string email)
        {
            return _context.Users.FirstOrDefault(u =>
                u.Email.Trim().ToLower() == email.Trim().ToLower());
        }

        public bool EmailExists(string email)
        {
            return _context.Users.Any(u =>
                u.Email.Trim().ToLower() == email.Trim().ToLower());
        }

        public User? Login(string email, string password)
        {
            return _context.Users.FirstOrDefault(u =>
                u.Email.Trim().ToLower() == email.Trim().ToLower() &&
                u.Password.Trim() == password.Trim());
        }

        public User Add(User user)
        {
            _context.Users.Add(user);
            _context.SaveChanges();
            return user;
        }

        public void Update(User user)
        {
            _context.Users.Update(user);
            _context.SaveChanges();
        }

        public void Delete(User user)
        {
            _context.Users.Remove(user);
            _context.SaveChanges();
        }
    }
}