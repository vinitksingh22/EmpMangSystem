import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
 
import { ApplyLeave } from './components/employee/apply-leave/apply-leave';
import { LeaveHistory } from './components/employee/leave-history/leave-history';
import { PendingLeaves } from './components/admin/pending-leaves/pending-leaves';
import { Login } from './components/auth/login/login';
import { Home } from './components/public/home/home';
import { authGuard } from './guards/auth-guard';
import { roleGuard } from './guards/role-guard';
import { CreateEmployee } from './components/admin/create-employee/create-employee';
import { EmployeeList } from './components/admin/employee-list/employee-list';
import { MyProfile } from './components/shared/my-profile/my-profile';
import { Dashboard } from './components/admin/dashboard/dashboard';
import { Attendance } from './components/admin/attendance/attendance';
import { EmpAttendance } from './components/employee/emp-attendance/emp-attendance';
import { ChangePassword } from './components/employee/change-password/change-password';
import { DepartmentManagement } from './components/admin/department-management/department-management';

const routes: Routes = [

   { path: '', component: Home },
     { path: 'login', component: Login },

   {
  path: 'admin/create-employee',
  component: CreateEmployee,
  canActivate: [authGuard, roleGuard],
  data: { roles: ['Admin'] }
},
   {
  path: 'admin/employee-list',
  component: EmployeeList,
  canActivate: [authGuard, roleGuard],
  data: { roles: ['Admin'] }
},
  {
  path: 'admin/attendance',
  component: Attendance,
  canActivate: [authGuard, roleGuard],
  data: { roles: ['Admin'] }
},
   {
  path: 'admin/dashboard',
  component: Dashboard,
  canActivate: [authGuard, roleGuard],
  data: { roles: ['Admin'] }
},

    {
  path: 'admin/departments',
  component: DepartmentManagement,
  canActivate: [authGuard, roleGuard],
  data: { roles: ['Admin'] }
},
  { path: 'apply-leave', component: ApplyLeave ,
 
     canActivate: [authGuard, roleGuard],
    data: { roles: ['Employee'] }
    },
 {
  path: 'employee/attendance',
  component: EmpAttendance,
  canActivate: [authGuard, roleGuard],
  data: { roles: ['Employee'] }
},

  {
  path: 'change-password',
  component: ChangePassword,
  canActivate: [authGuard, roleGuard],
data: { roles: ['Employee'] }
},

 { path: 'leave-history', component: LeaveHistory,
      canActivate: [authGuard, roleGuard],
    data: { roles: ['Employee'] }
    
    },
  
  { path: 'admin/pending-leaves', component: PendingLeaves, 

      canActivate: [authGuard, roleGuard],
    data: { roles: ['Admin'] }
    },
    {
  path: 'my-profile',
  component: MyProfile,
  canActivate: [authGuard]
},
  
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
