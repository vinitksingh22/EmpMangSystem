
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using EmployeeManagement.API.Data;
using EmployeeManagement.API.Models;
using System.Security.Claims;

namespace EmployeeManagement.API.Controllers
{
    [ApiController]
    [Authorize]
    [Route("api/[controller]")]
    public class EmployeeController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public EmployeeController(ApplicationDbContext context)
        {
            _context = context;
        }

        // ==========================================
        // GET: api/Employee/my-profile
        // ==========================================

        [HttpGet("my-profile")]
        public async Task<IActionResult> GetMyProfile()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userId, out int parsedUserId))
                return Unauthorized();

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Id == parsedUserId);

            if (user == null)
                return NotFound("User not found.");

            // Admin Profile
            if (user.Role == "Admin")
            {
                return Ok(new
                {
                    fullName = user.FullName,
                    email = user.Email,
                    role = user.Role,
                    employeeCode = (string?)null,
                    department = (string?)null,
                    designation = (string?)null,
                    phoneNumber = (string?)null,
                    dateOfJoining = (DateTime?)null
                });
            }

            // Employee Profile
            if (user.EmployeeId == null)
                return NotFound("Employee profile not linked.");

            var employee = await _context.Employees
                .FirstOrDefaultAsync(e => e.Id == user.EmployeeId);

            if (employee == null || employee.IsDeleted)
                return NotFound("Employee profile not found.");

            if (!employee.IsActive)
                return StatusCode(403, "Your account has been blocked.");

            return Ok(new
            {
                fullName = employee.FullName,
                email = employee.Email,
                role = user.Role,
                employeeCode = employee.EmployeeCode,

                department = await _context.Departments
                    .Where(d => d.Id == employee.DepartmentId)
                    .Select(d => d.DepartmentName)
                    .FirstOrDefaultAsync(),

                designation = employee.Designation,
                phoneNumber = employee.PhoneNumber,
                dateOfJoining = employee.DateOfJoining
            });
        }

        // ==========================================
        // GET: api/Employee
        // ADMIN: GET ALL EMPLOYEES
        // ==========================================

        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetEmployees()
        {
            var employees = await _context.Employees
                .Where(e => !e.IsDeleted)
                .Select(e => new
                {
                    e.Id,
                    e.EmployeeCode,
                    e.FullName,
                    e.Email,
                    e.PhoneNumber,

                    DepartmentName = _context.Departments
                        .Where(d => d.Id == e.DepartmentId)
                        .Select(d => d.DepartmentName)
                        .FirstOrDefault(),

                    e.DepartmentId,
                    e.Designation,
                    e.DateOfJoining,
                    e.EmploymentType,
                    e.Salary,
                    e.ReportingManagerId,
                    e.IsActive,
                    e.IsDeleted,

                    UserId = _context.Users
                        .Where(u =>
                            u.EmployeeId == e.Id &&
                            u.Role == "Employee")
                        .Select(u => (int?)u.Id)
                        .FirstOrDefault()
                })
                .ToListAsync();

            return Ok(employees);
        }

        // ==========================================
        // GET: api/Employee/{id}
        // ADMIN: GET EMPLOYEE BY ID
        // ==========================================

        [HttpGet("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetEmployeeById(int id)
        {
            var employee = await _context.Employees
                .FirstOrDefaultAsync(e =>
                    e.Id == id && !e.IsDeleted);

            if (employee == null)
                return NotFound("Employee not found.");

            return Ok(employee);
        }

        // ==========================================
        // POST: api/Employee
        // ADMIN: ADD EMPLOYEE
        // ==========================================

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> AddEmployee(Employee employee)
        {
            _context.Employees.Add(employee);
            await _context.SaveChangesAsync();

            return Ok(employee);
        }

        // ==========================================
        // PUT: api/Employee/{id}
        // ADMIN: UPDATE EMPLOYEE
        // ==========================================

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateEmployee(
            int id,
            Employee employee)
        {
            var existingEmployee = await _context.Employees
                .FirstOrDefaultAsync(e =>
                    e.Id == id && !e.IsDeleted);

            if (existingEmployee == null)
                return NotFound("Employee not found.");

            var department = await _context.Departments
                .FirstOrDefaultAsync(d =>
                    d.Id == employee.DepartmentId &&
                    d.IsActive);

            if (department == null)
                return BadRequest(
                    "Selected department does not exist or is inactive.");

            existingEmployee.FullName = employee.FullName;
            existingEmployee.Email = employee.Email;
            existingEmployee.DepartmentId = department.Id;
            existingEmployee.Department = department.DepartmentName;
            existingEmployee.Salary = employee.Salary;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Employee updated successfully.",
                employeeId = existingEmployee.EmployeeCode,
                department = department.DepartmentName,
                departmentId = department.Id
            });
        }

        // ==========================================
        // PUT: api/Employee/{id}/status
        // ADMIN: BLOCK / UNBLOCK EMPLOYEE
        // ==========================================

        [HttpPut("{id}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateEmployeeStatus(
            int id,
            [FromBody] bool isActive)
        {
            var employee = await _context.Employees
                .FirstOrDefaultAsync(e => e.Id == id);

            if (employee == null || employee.IsDeleted)
                return NotFound("Employee not found.");

            employee.IsActive = isActive;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = isActive
                    ? "Employee unblocked successfully."
                    : "Employee blocked successfully.",

                employeeId = employee.EmployeeCode,
                isActive = employee.IsActive
            });
        }

        // ==========================================
        // DELETE: api/Employee/{id}
        // ADMIN: SOFT DELETE EMPLOYEE
        // ==========================================

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteEmployee(int id)
        {
            var employee = await _context.Employees
                .FirstOrDefaultAsync(e => e.Id == id);

            if (employee == null || employee.IsDeleted)
                return NotFound("Employee not found.");

            employee.IsDeleted = true;
            employee.IsActive = false;
            employee.DeletedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Employee deleted successfully.",
                employeeId = employee.EmployeeCode,
                isDeleted = employee.IsDeleted,
                deletedAt = employee.DeletedAt
            });
        }
    }
}
