using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using EmployeeManagement.API.Data;
using EmployeeManagement.API.Models;
using System.Security.Claims;

namespace EmployeeManagement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
   [Authorize]
    public class LeaveController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public LeaveController(ApplicationDbContext context)
        {
            _context = context;
        }
 
     
       
  
[Authorize(Roles = "Employee")]

[HttpPost("apply")]
public async Task<IActionResult> ApplyLeave(Leave leave)
{
    var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

    if (userId == null)
        return Unauthorized();

    var user = await _context.Users.FindAsync(int.Parse(userId));

    if (user == null || user.EmployeeId == null)
        return BadRequest("Employee profile not linked.");

    // Validate dates
    if (leave.StartDate.Date < DateTime.UtcNow.Date ||
        leave.EndDate.Date < leave.StartDate.Date)
    {
        return BadRequest("Invalid leave dates.");
    }

    // Get existing Pending and Approved applications
    var existingLeaves = await _context.Leaves
        .Where(l =>
            l.EmployeeId == user.EmployeeId.Value &&
            l.Status != "Rejected")
        .ToListAsync();

    // Generate requested leave dates
    var requestedDates = Enumerable
        .Range(0, (leave.EndDate.Date - leave.StartDate.Date).Days + 1)
        .Select(offset => leave.StartDate.Date.AddDays(offset))
        .ToList();

    // Prevent overlapping applications
    bool hasOverlap = existingLeaves.Any(existing =>
        requestedDates.Any(date =>
            date >= existing.StartDate.Date &&
            date <= existing.EndDate.Date));

    if (hasOverlap)
    {
        return BadRequest(
            "You already have a pending or approved leave application for these dates."
        );
    }

    // Check monthly leave limit
    var currentMonth = new DateTime(
        leave.StartDate.Year,
        leave.StartDate.Month,
        1
    );

    var lastMonth = new DateTime(
        leave.EndDate.Year,
        leave.EndDate.Month,
        1
    );

    while (currentMonth <= lastMonth)
    {
        var monthStart = currentMonth;
        var monthEnd = currentMonth.AddMonths(1).AddDays(-1);

        // Count distinct existing leave dates in this month
        var existingDates = existingLeaves
            .SelectMany(existing =>
                Enumerable.Range(
                    0,
                    (existing.EndDate.Date - existing.StartDate.Date).Days + 1
                ).Select(offset => existing.StartDate.Date.AddDays(offset))
            )
            .Where(date =>
                date >= monthStart && date <= monthEnd)
            .Distinct()
            .ToHashSet();

        int existingDays = existingDates.Count;

        int requestedDays = requestedDates.Count(date =>
            date >= monthStart && date <= monthEnd);

        if (existingDays + requestedDays > 6)
        {
            return BadRequest(
                $"Monthly leave limit is 6 days for {currentMonth:MMMM yyyy}. " +
                $"You already have {existingDays} days used or pending."
            );
        }

        currentMonth = currentMonth.AddMonths(1);
    }

    // Create leave application
    var newLeave = new Leave
    {
        EmployeeId = user.EmployeeId.Value,
        Reason = leave.Reason,
        StartDate = leave.StartDate,
        EndDate = leave.EndDate,
        Status = "Pending",
        AppliedOn = DateTime.UtcNow
    };

    _context.Leaves.Add(newLeave);
    await _context.SaveChangesAsync();

    return Ok(new
    {
        message = "Leave applied successfully.",
        leave = newLeave
    });
}
          

// Admin views pending leave applications
[Authorize(Roles = "Admin")]
[HttpGet("pending")]
public async Task<IActionResult> GetPendingLeaves()
{
    var pendingLeaves = await (
        from leave in _context.Leaves
        join employee in _context.Employees
            on leave.EmployeeId equals employee.Id
        where leave.Status == "Pending"
        select new
        {
            leave.Id,
            leave.EmployeeId,
            EmployeeName = employee.FullName,
            Department = employee.Department,
            leave.Reason,
            leave.StartDate,
            leave.EndDate,
            leave.AppliedOn,
            leave.Status
        }
    ).ToListAsync();

    return Ok(pendingLeaves);
}
    

    // Admin approves or rejects leave
[Authorize(Roles = "Admin")]
[HttpPut("update-status/{id}")]
public async Task<IActionResult> UpdateLeaveStatus(
    int id,
    [FromBody] string status)
{
    if (status != "Approved" && status != "Rejected")
    {
        return BadRequest("Status must be Approved or Rejected.");
    }

    var leave = await _context.Leaves.FindAsync(id);

    if (leave == null)
    {
        return NotFound("Leave application not found.");
    }

    if (leave.Status != "Pending")
    {
        return BadRequest("Only pending leave applications can be updated.");
    }

    leave.Status = status;

    await _context.SaveChangesAsync();

    return Ok(new
    {
        message = $"Leave {status.ToLower()} successfully.",
        leave
    });
}
   


   [Authorize(Roles ="Employee")]
   [HttpGet("my-leaves")]
   public async Task<IActionResult> GetMyLeaves()
        {
            var userId=User.FindFirst( 
                 ClaimTypes.NameIdentifier 
                 )?.Value;
            if (userId == null)
            {
                return Unauthorized();
            }
            var user = await _context.Users.FindAsync(int.Parse(userId));

            if(user==null || user.EmployeeId == null)
            {
                return NotFound("Employees Profile not linked");
            }
            var leaves=await _context.Leaves
            .Where(l => l.EmployeeId == user.EmployeeId.Value).OrderByDescending(l=>l.AppliedOn).ToListAsync();

            return Ok(leaves);
        }

    }
}