namespace EmployeeManagement.API.Models
{
    public class User
    {
        public int Id {get;set;}
        public string FullName{get;set;}=string.Empty;
       public string Email { get; set; } = string.Empty;

        public string PasswordHash { get; set; } = string.Empty;

        public string Role { get; set; } = string.Empty;

        public int? EmployeeId { get; set; }
        public bool MustChangePassword { get; set; } = false;
    }
}