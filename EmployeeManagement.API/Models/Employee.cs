namespace EmployeeManagement.API.Models
{
    public class Employee
    {
        public int Id { get; set; }
        public string EmployeeCode { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string Department { get; set; } = string.Empty;
       
       public int? DepartmentId { get; set; }
         public string Designation { get; set; } = string.Empty;
        public DateTime DateOfJoining { get; set; }
        public string EmploymentType { get; set; } = "Full-time";
        public decimal Salary { get; set; }
        public int? ReportingManagerId { get; set; }

        // Account status
        public bool IsActive { get; set; } = true;

        // Soft delete
        public bool IsDeleted { get; set; } = false;
        public DateTime? DeletedAt { get; set; }
    }
}