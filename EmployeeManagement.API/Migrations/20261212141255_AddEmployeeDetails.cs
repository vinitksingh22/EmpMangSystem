
using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EmployeeManagement.API.Migrations;

public partial class _20261212141255_AddEmployeeDetails : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        // Add new employee columns
        migrationBuilder.AddColumn<DateTime>(
            name: "DateOfJoining",
            table: "Employees",
            type: "datetime2",
            nullable: false,
            defaultValue: new DateTime(1, 1, 1, 0, 0, 0));

        migrationBuilder.AddColumn<string>(
            name: "Designation",
            table: "Employees",
            type: "nvarchar(max)",
            nullable: false,
            defaultValue: "Not Specified");

        migrationBuilder.AddColumn<string>(
            name: "EmployeeCode",
            table: "Employees",
            type: "nvarchar(450)",
            nullable: false,
            defaultValue: "");

        migrationBuilder.AddColumn<string>(
            name: "EmploymentType",
            table: "Employees",
            type: "nvarchar(max)",
            nullable: false,
            defaultValue: "Full-time");

        migrationBuilder.AddColumn<string>(
            name: "PhoneNumber",
            table: "Employees",
            type: "nvarchar(max)",
            nullable: false,
            defaultValue: "");

        migrationBuilder.AddColumn<int>(
            name: "ReportingManagerId",
            table: "Employees",
            type: "int",
            nullable: true);

        // Generate unique codes for existing employees
        migrationBuilder.Sql(@"
            UPDATE Employees
            SET EmployeeCode =
                CONCAT('EMP', RIGHT('000000' + CAST(Id AS VARCHAR(20)), 6));

            UPDATE Employees
            SET Designation = 'Not Specified',
                EmploymentType = 'Full-time',
                DateOfJoining = GETDATE();
        ");

        // Create indexes
        migrationBuilder.CreateIndex(
            name: "IX_Employees_EmployeeCode",
            table: "Employees",
            column: "EmployeeCode",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Employees_ReportingManagerId",
            table: "Employees",
            column: "ReportingManagerId");

        // Reporting manager relationship
        migrationBuilder.AddForeignKey(
            name: "FK_Employees_Employees_ReportingManagerId",
            table: "Employees",
            column: "ReportingManagerId",
            principalTable: "Employees",
            principalColumn: "Id",
            onDelete: ReferentialAction.Restrict);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey(
            name: "FK_Employees_Employees_ReportingManagerId",
            table: "Employees");

        migrationBuilder.DropIndex(
            name: "IX_Employees_EmployeeCode",
            table: "Employees");

        migrationBuilder.DropIndex(
            name: "IX_Employees_ReportingManagerId",
            table: "Employees");

        migrationBuilder.DropColumn(
            name: "DateOfJoining",
            table: "Employees");

        migrationBuilder.DropColumn(
            name: "Designation",
            table: "Employees");

        migrationBuilder.DropColumn(
            name: "EmployeeCode",
            table: "Employees");

        migrationBuilder.DropColumn(
            name: "EmploymentType",
            table: "Employees");

        migrationBuilder.DropColumn(
            name: "PhoneNumber",
            table: "Employees");

        migrationBuilder.DropColumn(
            name: "ReportingManagerId",
            table: "Employees");
    }
}
