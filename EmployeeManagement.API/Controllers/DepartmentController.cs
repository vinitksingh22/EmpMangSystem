
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using EmployeeManagement.API.Data;
using EmployeeManagement.API.Models;
using EmployeeManagement.API.DTOs;

namespace EmployeeManagement.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class DepartmentController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DepartmentController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/Department
        [HttpGet]
        public async Task<IActionResult> GetDepartments()
        {
            var departments = await _context.Departments
                .OrderBy(d => d.DepartmentName)
                .ToListAsync();

            return Ok(departments);
        }


// POST: api/Department
    

[HttpPost]
public async Task<IActionResult> CreateDepartment(
    [FromBody] DepartmentDTO department)
{
    if (!ModelState.IsValid)
    {
        return BadRequest(ModelState);
    }

    string departmentName = department.DepartmentName.Trim();

    bool exists = await _context.Departments.AnyAsync(d =>
        d.DepartmentName.ToLower() == departmentName.ToLower());

    if (exists)
    {
        return BadRequest("Department already exists.");
    }

    var newDepartment = new Department
    {
        DepartmentName = departmentName,
        Description = department.Description?.Trim() ?? string.Empty,
        IsActive = true,
        CreatedAt = DateTime.UtcNow
    };

    _context.Departments.Add(newDepartment);
    await _context.SaveChangesAsync();

    return Ok(new
    {
        message = "Department created successfully.",
        department = newDepartment
    });
}


// PUT: api/Department/1
   

[HttpPut("{id}")]
public async Task<IActionResult> UpdateDepartment(
    int id, [FromBody] DepartmentDTO department)
{
    if (!ModelState.IsValid)
    {
        return BadRequest(ModelState);
    }

    var existingDepartment = await _context.Departments
        .FirstOrDefaultAsync(d => d.Id == id);

    if (existingDepartment == null)
    {
        return NotFound("Department not found.");
    }

    string departmentName = department.DepartmentName.Trim();

    bool duplicateExists = await _context.Departments.AnyAsync(d =>
        d.Id != id &&
        d.DepartmentName.ToLower() == departmentName.ToLower());

    if (duplicateExists)
    {
        return BadRequest("Department name already exists.");
    }

    existingDepartment.DepartmentName = departmentName;
    existingDepartment.Description = department.Description?.Trim() ?? string.Empty;

    await _context.SaveChangesAsync();

    return Ok(new
    {
        message = "Department updated successfully.",
        department = existingDepartment
    });
}




// PUT: api/Department/1/status
[HttpPut("{id}/status")]
public async Task<IActionResult> UpdateDepartmentStatus(
    int id, [FromBody] bool isActive)
{
    var department = await _context.Departments
        .FirstOrDefaultAsync(d => d.Id == id);

    if (department == null)
    {
        return NotFound("Department not found.");
    }

    department.IsActive = isActive;

    await _context.SaveChangesAsync();

    return Ok(new
    {
        message = isActive
            ? "Department activated successfully."
            : "Department deactivated successfully.",
        departmentId = department.Id,
        isActive = department.IsActive
    });
}

    }
}
