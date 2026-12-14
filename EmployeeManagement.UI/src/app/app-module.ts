import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { ApplyLeave } from './components/employee/apply-leave/apply-leave';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { LeaveHistory } from './components/employee/leave-history/leave-history';
import { PendingLeaves } from './components/admin/pending-leaves/pending-leaves';
import { Login } from './components/auth/login/login';
import { Home } from './components/public/home/home';
import { CreateEmployee } from './components/admin/create-employee/create-employee';
import { EmployeeList } from './components/admin/employee-list/employee-list';
import { Navbar } from './shared/navbar/navbar';
import { MyProfile } from './components/shared/my-profile/my-profile';
import { Dashboard } from './components/admin/dashboard/dashboard';
import { Attendance } from './components/admin/attendance/attendance';
import { EmpAttendance } from './components/employee/emp-attendance/emp-attendance';
import { ChangePassword } from './components/employee/change-password/change-password';
import { DepartmentManagement } from './components/admin/department-management/department-management';

@NgModule({
  declarations: [
    App,
    ApplyLeave,
    LeaveHistory,
    PendingLeaves,
    Login,
    Home,
    CreateEmployee,
    EmployeeList,
    Navbar,
    MyProfile,
    Dashboard,
    Attendance,
    EmpAttendance,
    ChangePassword,
    DepartmentManagement,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    CommonModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule
  ],
  providers: [
    provideBrowserGlobalErrorListeners()
  ],
  bootstrap: [App]
})
export class AppModule { }
