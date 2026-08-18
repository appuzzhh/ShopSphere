using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using ShopSphereAPI.DTOs;
using ShopSphereAPI.Interfaces;
using ShopSphereAPI.Models;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace ShopSphereAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsersController : ControllerBase
    {
        private readonly IUserRepository _repository;
        private readonly IConfiguration _configuration;
        private readonly ILogger<UsersController> _logger;

        public UsersController(
            IUserRepository repository,
            IConfiguration configuration,
            ILogger<UsersController> logger)
        {
            _repository = repository;
            _configuration = configuration;
            _logger = logger;
        }

        // ===========================
        // GET ALL USERS
        // ===========================
        [HttpGet]
        public IActionResult GetUsers()
        {
            _logger.LogInformation("Fetching all users.");

            return Ok(new ApiResponse<List<User>>(
                true,
                "Users fetched successfully.",
                _repository.GetAll()
            ));
        }

        // ===========================
        // REGISTER
        // ===========================
        [HttpPost("register")]
        public IActionResult Register([FromBody] RegisterDTO dto)
        {
            _logger.LogInformation("Register request for {Email}", dto.Email);

            if (!ModelState.IsValid)
            {
                return BadRequest(new ApiResponse<object>(
                    false,
                    "Validation failed.",
                    ModelState
                ));
            }

            if (_repository.EmailExists(dto.Email))
            {
                return BadRequest(new ApiResponse<object>(
                    false,
                    "Email already exists.",
                    null
                ));
            }

            var user = new User
            {
                Name = dto.Name,
                Email = dto.Email,
                Password = dto.Password,
                Role = "User"
            };

            _repository.Add(user);

            return Ok(new ApiResponse<User>(
                true,
                "User registered successfully.",
                user
            ));
        }

        // ===========================
        // LOGIN
        // ===========================
        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginDTO dto)
        {
            _logger.LogInformation("Login attempt for {Email}", dto.Email);

            var user = _repository.Login(dto.Email, dto.Password);

            if (user == null)
            {
                return Unauthorized(new ApiResponse<object>(
                    false,
                    "Invalid Email or Password.",
                    null
                ));
            }

            var claims = new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.Email),
                new Claim(ClaimTypes.Name, user.Name),
                new Claim(ClaimTypes.Role, user.Role),
                new Claim("UserId", user.Id.ToString())
            };

            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!));

            var creds = new SigningCredentials(
                key,
                SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.Now.AddHours(3),
                signingCredentials: creds);

            var jwt = new JwtSecurityTokenHandler().WriteToken(token);

            return Ok(new ApiResponse<object>(
                true,
                "Login Successful.",
                new
                {
                    token = jwt,
                    user = new
                    {
                        user.Id,
                        user.Name,
                        user.Email,
                        user.Role
                    }
                }
            ));
        }

        // ===========================
        // UPDATE USER
        // ===========================
        [HttpPut("{id}")]
        public IActionResult UpdateUser(int id, [FromBody] RegisterDTO dto)
        {
            var user = _repository.GetById(id);

            if (user == null)
            {
                return NotFound(new ApiResponse<object>(
                    false,
                    "User not found.",
                    null
                ));
            }

            user.Name = dto.Name;
            user.Email = dto.Email;
            user.Password = dto.Password;

            _repository.Update(user);

            return Ok(new ApiResponse<User>(
                true,
                "User updated successfully.",
                user
            ));
        }

        // ===========================
        // DELETE USER
        // ===========================
        [HttpDelete("{id}")]
        public IActionResult DeleteUser(int id)
        {
            var user = _repository.GetById(id);

            if (user == null)
            {
                return NotFound(new ApiResponse<object>(
                    false,
                    "User not found.",
                    null
                ));
            }

            _repository.Delete(user);

            return Ok(new ApiResponse<object>(
                true,
                "User deleted successfully.",
                null
            ));
        }
    }
}