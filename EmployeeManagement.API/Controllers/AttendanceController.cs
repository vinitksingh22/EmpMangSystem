
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using EmployeeManagement.API.Data;
using System.Security.Claims;

namespace EmployeeManagement.API.Controllers
{
    [ApiController]
    [Authorize]
    [Route("api/[controller]")]
    public class AttendanceController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AttendanceController(ApplicationDbContext context)
        {
            _context = context;
        }

        // ==========================================
        // EMPLOYEE CHECK-IN
        // ==========================================

        [HttpPost("check-in")]
        [Authorize(Roles = "Employee")]
        public async Task<IActionResult> CheckIn()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userId, out int id))
                return Unauthorized("Invalid user.");

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Id == id);

            if (user == null || user.EmployeeId == null)
                return Unauthorized("Employee account not found.");

            var employee = await _context.Employees
                .FirstOrDefaultAsync(e =>
                    e.Id == user.EmployeeId &&
                    e.IsActive &&
                    !e.IsDeleted);

            if (employee == null)
                return Unauthorized("Employee account is unavailable.");

            var now = DateTime.Now;
            var today = now.Date;

            var existingAttendance = await _context.Attendances
                .FirstOrDefaultAsync(a =>
                    a.EmployeeId == employee.Id &&
                    a.AttendanceDate == today);

            if (existingAttendance != null)
                return BadRequest("You have already checked in today.");

            // Office timing: 9:00 AM with 15-minute grace period
            var officeStartTime = today.AddHours(9);
            var gracePeriodEnd = officeStartTime.AddMinutes(15);

            string attendanceStatus =
                now > gracePeriodEnd ? "Late" : "Present";

            var attendance = new Models.Attendance
            {
                EmployeeId = employee.Id,
                AttendanceDate = today,
                CheckInTime = now,
                Status = attendanceStatus
            };

            _context.Attendances.Add(attendance);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Check-in successful.",
                checkInTime = attendance.CheckInTime,
                status = attendance.Status
            });
        }

        // ==========================================
        // EMPLOYEE CHECK-OUT
        // ==========================================

        [HttpPut("check-out")]
        [Authorize(Roles = "Employee")]
        public async Task<IActionResult> CheckOut()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userId, out int id))
                return Unauthorized("Invalid user.");

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Id == id);

            if (user == null || user.EmployeeId == null)
                return Unauthorized("Employee account not found.");

            var employee = await _context.Employees
                .FirstOrDefaultAsync(e =>
                    e.Id == user.EmployeeId &&
                    e.IsActive &&
                    !e.IsDeleted);

            if (employee == null)
                return Unauthorized("Employee account is unavailable.");

            var today = DateTime.Today;

            var attendance = await _context.Attendances
                .FirstOrDefaultAsync(a =>
                    a.EmployeeId == employee.Id &&
                    a.AttendanceDate == today);

            if (attendance == null)
                return BadRequest("Please check in first.");

            if (attendance.CheckOutTime != null)
                return BadRequest("You have already checked out today.");

            var checkOutTime = DateTime.Now;

            if (attendance.CheckInTime == null ||
                checkOutTime < attendance.CheckInTime.Value)
                return BadRequest("Invalid check-out time.");

            attendance.CheckOutTime = checkOutTime;

            var workingHours = (
                checkOutTime - attendance.CheckInTime.Value
            ).TotalHours;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Check-out successful.",
                checkOutTime = attendance.CheckOutTime,
                workingHours = Math.Round(workingHours, 2),
                status = attendance.Status
            });
        }

        // ==========================================
        // EMPLOYEE ATTENDANCE HISTORY
        // DAILY / WEEKLY / MONTHLY
        // ==========================================

        [HttpGet("my-attendance")]
        [Authorize(Roles = "Employee")]
        public async Task<IActionResult> GetMyAttendance(
            [FromQuery] DateTime? startDate,
            [FromQuery] DateTime? endDate)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userId, out int id))
                return Unauthorized("Invalid user.");

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Id == id);

            if (user == null || user.EmployeeId == null)
                return Unauthorized("Employee account not found.");

            var employee = await _context.Employees
                .FirstOrDefaultAsync(e =>
                    e.Id == user.EmployeeId &&
                    e.IsActive &&
                    !e.IsDeleted);

            if (employee == null)
                return Unauthorized("Employee account is unavailable.");

            // Default date range: current month
            var from = startDate?.Date
                ?? new DateTime(
                    DateTime.Today.Year,
                    DateTime.Today.Month,
                    1);

            var to = endDate?.Date
                ?? from.AddMonths(1).AddDays(-1);

            if (to < from)
                return BadRequest(
                    "End date cannot be earlier than start date.");

            if ((to - from).TotalDays > 366)
                return BadRequest(
                    "Maximum report range is 366 days.");

            var exclusiveEndDate = to.AddDays(1);

            var records = await _context.Attendances
                .Where(a =>
                    a.EmployeeId == employee.Id &&
                    a.AttendanceDate >= from &&
                    a.AttendanceDate < exclusiveEndDate)
                .OrderByDescending(a => a.AttendanceDate)
                .ToListAsync();

            var attendanceRecords = records.Select(a => new
            {
                a.Id,
                a.EmployeeId,
                a.AttendanceDate,
                a.CheckInTime,
                a.CheckOutTime,
                a.Status,

                WorkingHours =
                    a.CheckInTime.HasValue &&
                    a.CheckOutTime.HasValue
                    ? Math.Round(
                        (a.CheckOutTime.Value -
                         a.CheckInTime.Value).TotalHours, 2)
                    : 0
            });

            return Ok(attendanceRecords);
        }

        // ==========================================
        // ADMIN: VIEW ALL EMPLOYEE ATTENDANCE
        // ==========================================

       
[HttpGet("all")]
[Authorize(Roles = "Admin")]
public async Task<IActionResult> GetAllAttendance(
    [FromQuery] int page = 1,
    [FromQuery] int pageSize = 10)
{
    // Validate pagination
    if (page < 1)
        return BadRequest("Page must be greater than 0.");

    if (pageSize != 10 && pageSize != 25 && pageSize != 50)
        return BadRequest("Page size must be 10, 25, or 50.");

    // Base query
    var query =
        from attendance in _context.Attendances
        join employee in _context.Employees
            on attendance.EmployeeId equals employee.Id
        where !employee.IsDeleted
        select new
        {
            attendance.Id,
            employeeId = employee.Id,
            employeeName = employee.FullName,
            employeeCode = employee.EmployeeCode,
            department = employee.Department,
            attendanceDate = attendance.AttendanceDate,
            checkInTime = attendance.CheckInTime,
            checkOutTime = attendance.CheckOutTime,
            status = attendance.Status,

            workingHours =
                attendance.CheckInTime.HasValue &&
                attendance.CheckOutTime.HasValue
                ? Math.Round(
                    (attendance.CheckOutTime.Value -
                     attendance.CheckInTime.Value).TotalHours, 2)
                : 0
        };

    // Total records before pagination
    var totalCount = await query.CountAsync();

    // Paginated records
    var records = await query
        .OrderByDescending(a => a.attendanceDate)
        .ThenByDescending(a => a.Id)
        .Skip((page - 1) * pageSize)
        .Take(pageSize)
        .ToListAsync();

    var totalPages = (int)Math.Ceiling(
        totalCount / (double)pageSize);

    return Ok(new
    {
        items = records,
        totalCount,
        page,
        pageSize,
        totalPages
    });
}

       
        // ==========================================
// ADMIN: INDIVIDUAL EMPLOYEE ATTENDANCE REPORT
// ==========================================

[HttpGet("employee-report/{employeeId}")]
[Authorize(Roles = "Admin")]
public async Task<IActionResult> GetEmployeeAttendanceReport(
    int employeeId,
    [FromQuery] DateTime? startDate,
    [FromQuery] DateTime? endDate)
{
    if (employeeId <= 0)
        return BadRequest("Invalid employee ID.");

    var employee = await _context.Employees
        .FirstOrDefaultAsync(e =>
            e.Id == employeeId &&
            !e.IsDeleted);

    if (employee == null)
        return NotFound("Employee not found.");

    var from = startDate?.Date
        ?? new DateTime(
            DateTime.Today.Year,
            DateTime.Today.Month,
            1);

    var to = endDate?.Date
        ?? from.AddMonths(1).AddDays(-1);

    if (to < from)
        return BadRequest("End date cannot be earlier than start date.");

    if ((to - from).TotalDays > 366)
        return BadRequest("Maximum report range is 366 days.");

    var exclusiveEndDate = to.AddDays(1);

    var records = await _context.Attendances
        .Where(a =>
            a.EmployeeId == employeeId &&
            a.AttendanceDate >= from &&
            a.AttendanceDate < exclusiveEndDate)
        .OrderByDescending(a => a.AttendanceDate)
        .ToListAsync();

    var attendanceRecords = records.Select(a => new
    {
        a.Id,
        employeeId = employee.Id,
        employeeName = employee.FullName,
        employeeCode = employee.EmployeeCode,
        a.AttendanceDate,
        a.CheckInTime,
        a.CheckOutTime,
        a.Status,

        WorkingHours =
            a.CheckInTime.HasValue &&
            a.CheckOutTime.HasValue
            ? Math.Round(
                (a.CheckOutTime.Value -
                 a.CheckInTime.Value).TotalHours, 2)
            : 0
    }).ToList();

    var presentDays = records.Count(a =>
        a.Status == "Present" || a.Status == "Late");

    var lateDays = records.Count(a =>
        a.Status == "Late");

    var totalWorkingHours = records.Sum(a =>
        a.CheckInTime.HasValue && a.CheckOutTime.HasValue
            ? (a.CheckOutTime.Value - a.CheckInTime.Value).TotalHours
            : 0);

    return Ok(new
    {
        employee = new
        {
            employee.Id,
            employee.FullName,
            employee.EmployeeCode,
            employee.Email
        },

        summary = new
        {
            totalRecords = records.Count,
            presentDays,
            lateDays,
            totalWorkingHours = Math.Round(totalWorkingHours, 2)
        },

        attendanceRecords
    });
}
    

        // ==========================================
        // ADMIN: ATTENDANCE SUMMARY
        // ==========================================

        [HttpGet("summary")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAttendanceSummary()
        {
            var today = DateTime.Today;

            var activeEmployees = await _context.Employees
                .Where(e => e.IsActive && !e.IsDeleted)
                .Select(e => e.Id)
                .ToListAsync();

            var totalEmployees = activeEmployees.Count;

            var checkedInToday = await _context.Attendances
                .CountAsync(a =>
                    a.AttendanceDate == today &&
                    activeEmployees.Contains(a.EmployeeId));

            var notCheckedInToday =
                totalEmployees - checkedInToday;

            return Ok(new
            {
                totalEmployees,
                checkedInToday,
                notCheckedInToday
            });
        }
    }
}
