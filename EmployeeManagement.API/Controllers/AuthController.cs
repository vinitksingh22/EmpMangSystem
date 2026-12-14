
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EmployeeManagement.API.Data;
using EmployeeManagement.API.Models;
using EmployeeManagement.API.DTOs;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authorization;



namespace EmployeeManagement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;

        public AuthController(
            ApplicationDbContext context,
            IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        // POST: api/Auth/register
        
         
[HttpPost("register")]
[Authorize(Roles = "Admin")]
public async Task<IActionResult> Register(RegisterDTO request)
{
    // 1. Check duplicate email
    var existingUser = await _context.Users
        .AnyAsync(u => u.Email == request.Email);

    if (existingUser)
        return BadRequest("Email already registered. Please use another email.");

    // 2. Validate Department
    var department = await _context.Departments
        .FirstOrDefaultAsync(d =>
            d.Id == request.DepartmentId && d.IsActive);

    if (department == null)
        return BadRequest("Selected department does not exist or is inactive.");

    // 3. Validate reporting manager
    if (request.ReportingManagerId.HasValue)
    {
        var managerExists = await _context.Employees
            .AnyAsync(e =>
                e.Id == request.ReportingManagerId.Value &&
                e.IsActive &&
                !e.IsDeleted);

        if (!managerExists)
            return BadRequest("Selected reporting manager does not exist or is unavailable.");
    }

    // 4. Validate joining date
    if (request.DateOfJoining == default)
        return BadRequest("Please provide a valid joining date.");

    // 5. Start database transaction
    using var transaction = await _context.Database.BeginTransactionAsync();

    try
    {
        // 6. Generate Employee Code
        var lastEmployeeId = await _context.Employees
            .MaxAsync(e => (int?)e.Id) ?? 0;

        var employeeCode = $"EMP{lastEmployeeId + 1:D3}";

        // 7. Create Employee
        var employee = new Employee
        {
            EmployeeCode = employeeCode,
            FullName = request.FullName,
            Email = request.Email,
            PhoneNumber = request.PhoneNumber,

            Department = department.DepartmentName,
            DepartmentId = department.Id,

            Designation = request.Designation,
            DateOfJoining = request.DateOfJoining,
            EmploymentType = request.EmploymentType,
            Salary = request.Salary,
            ReportingManagerId = request.ReportingManagerId
        };

        _context.Employees.Add(employee);
        await _context.SaveChangesAsync();

        // 8. Hash Password
        string passwordHash =
            BCrypt.Net.BCrypt.HashPassword(request.Password);

        // 9. Create User Account
        var user = new User
        {
            FullName = request.FullName,
            Email = request.Email,
            PasswordHash = passwordHash,
            Role = "Employee",
            EmployeeId = employee.Id
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        // 10. Commit Transaction
        await transaction.CommitAsync();

        return Ok(new
        {
            message = "Employee registered successfully.",
            employeeId = employee.EmployeeCode,
            employeeName = employee.FullName,
            email = employee.Email,
            department = department.DepartmentName,
            departmentId = department.Id
        });
    }
    catch (Exception)
    {
        await transaction.RollbackAsync();
        throw;
    }
}



        // POST: api/Auth/login

     
[HttpPost("login")]
public async Task<IActionResult> Login(LoginDTO request)
{
    // 1. Find user
    var user = await _context.Users
        .FirstOrDefaultAsync(u => u.Email == request.Email);

    if (user == null)
        return Unauthorized("Invalid email or password.");

    // 2. Verify password
    bool isPasswordValid = BCrypt.Net.BCrypt.Verify(
        request.Password,
        user.PasswordHash
    );

    if (!isPasswordValid)
        return Unauthorized("Invalid email or password.");

    // 3. Check employee account status
    if (user.Role == "Employee")
    {
        var employee = await _context.Employees
            .FirstOrDefaultAsync(e => e.Id == user.EmployeeId);

        if (employee == null || employee.IsDeleted)
            return Unauthorized("Your employee account is unavailable.");

        if (!employee.IsActive)
            return Unauthorized("Your account has been blocked. Please contact Admin.");
    }

    // 4. Create JWT claims
    var claims = new[]
    {
        new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
        new Claim(ClaimTypes.Name, user.FullName),
        new Claim(ClaimTypes.Email, user.Email),
        new Claim(ClaimTypes.Role, user.Role)
    };

    // 5. JWT configuration
    var key = new SymmetricSecurityKey(
        Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!)
    );

    var credentials = new SigningCredentials(
        key,
        SecurityAlgorithms.HmacSha256
    );

    // 6. Generate token
    var token = new JwtSecurityToken(
        issuer: _configuration["Jwt:Issuer"],
        audience: _configuration["Jwt:Audience"],
        claims: claims,
        expires: DateTime.UtcNow.AddMinutes(
            Convert.ToDouble(_configuration["Jwt:ExpiryMinutes"])
        ),
        signingCredentials: credentials
    );

    var jwtToken = new JwtSecurityTokenHandler()
        .WriteToken(token);

    return Ok(new
    {
        message = "Login successful.",
        token = jwtToken,
        user = new
        {
            user.Id,
            user.FullName,
            user.Email,
            user.Role,
            user.MustChangePassword
        }
    });
}
     
      
[HttpPut("reset-password/{userId}")]
[Authorize(Roles = "Admin")]
public async Task<IActionResult> ResetPassword(
    int userId,
    [FromBody] string newPassword)
{
    if (string.IsNullOrWhiteSpace(newPassword) ||
        newPassword.Length < 8)
    {
        return BadRequest(
            "Password must contain at least 8 characters."
        );
    }

    var user = await _context.Users
        .FirstOrDefaultAsync(u =>
            u.Id == userId && u.Role == "Employee");

    if (user == null)
        return NotFound("Employee account not found.");

    user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(newPassword);

    user.MustChangePassword = true;

    await _context.SaveChangesAsync();

    return Ok(new
    {
        message = "Employee password reset successfully.",
        mustChangePassword = true
    });
}
  
      
       
[HttpPut("change-password")]
[Authorize(Roles = "Employee")]
public async Task<IActionResult> ChangePassword(
    ChangePasswordDTO request)
{
    var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

    if (!int.TryParse(userId, out int id))
        return Unauthorized("Invalid user.");

    var user = await _context.Users
        .FirstOrDefaultAsync(u =>
            u.Id == id && u.Role == "Employee");

    if (user == null)
        return NotFound("Employee account not found.");

    if (!BCrypt.Net.BCrypt.Verify(
        request.CurrentPassword,
        user.PasswordHash))
    {
        return BadRequest("Current password is incorrect.");
    }

    if (request.NewPassword.Length < 8)
        return BadRequest("Password must contain at least 8 characters.");

    user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(
        request.NewPassword);

    user.MustChangePassword = false;

    await _context.SaveChangesAsync();

    return Ok(new
    {
        message = "Password changed successfully.",
        mustChangePassword = false
    });
}


    }
}
