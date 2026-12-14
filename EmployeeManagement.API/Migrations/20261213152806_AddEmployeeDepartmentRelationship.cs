using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EmployeeManagement.API.Migrations;

/// <inheritdoc />
public partial class _20261213152806_AddEmployeeDepartmentRelationship : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<int>(
            name: "DepartmentId",
            table: "Employees",
            type: "int",
            nullable: true);

        migrationBuilder.CreateIndex(
            name: "IX_Employees_DepartmentId",
            table: "Employees",
            column: "DepartmentId");

        migrationBuilder.AddForeignKey(
            name: "FK_Employees_Departments_DepartmentId",
            table: "Employees",
            column: "DepartmentId",
            principalTable: "Departments",
            principalColumn: "Id",
            onDelete: ReferentialAction.Restrict);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey(
            name: "FK_Employees_Departments_DepartmentId",
            table: "Employees");

        migrationBuilder.DropIndex(
            name: "IX_Employees_DepartmentId",
            table: "Employees");

        migrationBuilder.DropColumn(
            name: "DepartmentId",
            table: "Employees");
    }
}
