
using Microsoft.EntityFrameworkCore;
using EmployeeManagement.API.Models;

namespace EmployeeManagement.API.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(
            DbContextOptions<ApplicationDbContext> options
        ) : base(options)
        {
        }

        public DbSet<Employee> Employees { get; set; }
        public DbSet<User> Users { get; set; }
        public DbSet<Leave> Leaves { get; set; }
        public DbSet<Attendance> Attendances { get; set; }
      public DbSet<Department> Departments { get; set; }
      protected override void OnModelCreating(ModelBuilder modelBuilder)
{
    base.OnModelCreating(modelBuilder);

    // Salary precision
    modelBuilder.Entity<Employee>()
        .Property(e => e.Salary)
        .HasPrecision(18, 2);

    // Unique Employee Code
    modelBuilder.Entity<Employee>()
        .HasIndex(e => e.EmployeeCode)
        .IsUnique();

    // Optional Reporting Manager relationship
    modelBuilder.Entity<Employee>()
        .HasOne<Employee>()
        .WithMany()
        .HasForeignKey(e => e.ReportingManagerId)
        .IsRequired(false)
        .OnDelete(DeleteBehavior.Restrict);

    // Unique Email for Admin and Employees
    modelBuilder.Entity<User>()
        .HasIndex(u => u.Email)
        .IsUnique();

        modelBuilder.Entity<Attendance>()
    .HasIndex(a => new { a.EmployeeId, a.AttendanceDate })
    .IsUnique();

modelBuilder.Entity<Attendance>()
    .HasOne<Employee>()
    .WithMany()
    .HasForeignKey(a => a.EmployeeId)
    .OnDelete(DeleteBehavior.Restrict);


  // Optional Department relationship
modelBuilder.Entity<Employee>()
    .HasOne<Department>()
    .WithMany()
    .HasForeignKey(e => e.DepartmentId)
    .IsRequired(false)
    .OnDelete(DeleteBehavior.Restrict);
}


    }}