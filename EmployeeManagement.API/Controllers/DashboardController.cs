
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using EmployeeManagement.API.Data;

namespace EmployeeManagement.API.Controllers
{
    [ApiController]
    [Authorize(Roles = "Admin")]
    [Route("api/[controller]")]
    public class DashboardController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DashboardController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/Dashboard/stats
        [HttpGet("stats")]
        public async Task<IActionResult> GetDashboardStats()
        {
            var totalEmployees = await _context.Employees
                .CountAsync(e => !e.IsDeleted);

            var activeEmployees = await _context.Employees
                .CountAsync(e => !e.IsDeleted && e.IsActive);

            var pendingLeaves = await _context.Leaves
                .CountAsync(l => l.Status == "Pending");

            return Ok(new
            {
                totalEmployees,
                activeEmployees,
                pendingLeaves
            });
        }

        // GET: api/Dashboard/recent-leaves
        [HttpGet("recent-leaves")]
        public async Task<IActionResult> GetRecentLeaves()
        {
            var recentLeaves = await (
                from leave in _context.Leaves
                join employee in _context.Employees
                    on leave.EmployeeId equals employee.Id
                where !employee.IsDeleted
                orderby leave.AppliedOn descending
                select new
                {
                    leaveId = leave.Id,
                    employeeName = employee.FullName,
                    employeeCode = employee.EmployeeCode,
                    department = employee.Department,
                    startDate = leave.StartDate,
                    endDate = leave.EndDate,
                    status = leave.Status,
                    reason = leave.Reason,
                    appliedOn = leave.AppliedOn
                }
            )
            .Take(5)
            .ToListAsync();

            return Ok(recentLeaves);
        }
    }
}
