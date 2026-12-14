using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EmployeeManagement.API.Migrations;

/// <inheritdoc />
public partial class _20261213081709_AddAttendanceConstraints : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateIndex(
            name: "IX_Attendances_EmployeeId_AttendanceDate",
            table: "Attendances",
            columns: new[] { "EmployeeId", "AttendanceDate" },
            unique: true);

        migrationBuilder.AddForeignKey(
            name: "FK_Attendances_Employees_EmployeeId",
            table: "Attendances",
            column: "EmployeeId",
            principalTable: "Employees",
            principalColumn: "Id",
            onDelete: ReferentialAction.Restrict);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey(
            name: "FK_Attendances_Employees_EmployeeId",
            table: "Attendances");

        migrationBuilder.DropIndex(
            name: "IX_Attendances_EmployeeId_AttendanceDate",
            table: "Attendances");
    }
}
