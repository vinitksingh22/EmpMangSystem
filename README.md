# Nexora Technologies – Employee Management System (EMS)

A full-stack Employee Management System built using **Angular 20, ASP.NET Core Web API (.NET 11), and Microsoft SQL Server**.

The application helps organizations manage employee records, attendance, leave requests, departments, and administrative operations through role-based access.

## 🚀 Tech Stack

### Frontend
- Angular 20
- TypeScript
- HTML5
- CSS3
- Bootstrap (where used)

### Backend
- ASP.NET Core Web API (.NET 11)
- C#
- Entity Framework Core
- JWT Authentication
- BCrypt Password Hashing

### Database
- Microsoft SQL Server
- SQL Server LocalDB
- Entity Framework Core Migrations

## ✨ Features

### Admin Module
- Admin login and authentication
- Admin dashboard
- Employee management
- Create and manage employee records
- Edit employee details
- Block and unblock employees
- Reset employee passwords
- Department management
- View employee attendance
- Generate employee attendance reports
- Review and manage leave requests

### Employee Module
- Secure employee login
- View personal profile
- Mark attendance
- Check attendance records
- Apply for leave
- View leave request status

### Security
- JWT-based authentication
- Role-based authorization (Admin and Employee)
- Password hashing using BCrypt
- Protected API endpoints
- Admin-controlled employee registration

## 📁 Project Structure

```text
EmpMangSys/
│
├── EmployeeManagement.API/
│   ├── Controllers/
│   ├── Models/
│   ├── Data/
│   ├── DTOs/
│   ├── Migrations/
│   ├── Services/
│   ├── appsettings.json
│   └── Program.cs
│
├── EmployeeManagement.UI/
│   └── src/
│       └── app/
│           ├── components/
│           ├── services/
│           ├── guards/
│           └── app-routing.module.ts
│
└── README.md
```

*Folder names may vary depending on the final project structure.*

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd EmpMangSys
```

### 2. Backend Setup

Navigate to the backend folder:

```bash
cd EmployeeManagement.API
```

Restore dependencies:

```bash
dotnet restore
```

Configure your database connection string and JWT settings using your local configuration or .NET User Secrets.

Apply database migrations:

```bash
dotnet ef database update
```

Run the backend:

```bash
dotnet run
```

Backend API:

```text
http://localhost:5170
```

### 3. Frontend Setup

Open another terminal and navigate to:

```bash
cd EmployeeManagement.UI
```

Install dependencies:

```bash
npm install
```

Run Angular:

```bash
ng serve --port 3000
```

Frontend application:

```text
http://localhost:3000
```

## 🔐 Authentication

The application uses JWT authentication and role-based access control.

- **Admin:** Manages employees, departments, attendance, and leave approvals.
- **Employee:** Accesses their own profile, attendance, and leave functionality.

Employee accounts are created and managed by the Admin.

## 🗄️ Database

The application uses Microsoft SQL Server.

Local development database:

```text
EmployeeManagementDB
```

Configure your own database connection before running migrations.

## 🛠️ Future Improvements

- Deploy frontend and backend to cloud hosting.
- Add automated testing.
- Improve dashboard analytics.
- Add more reporting capabilities.
- Introduce notifications for leave approvals.

## 👨‍💻 Author

**Vinit Kumar Singh**

Full Stack Developer | Angular | C# | ASP.NET Core | SQL Server

---

⭐ If you find this project useful, feel free to explore the repository.
