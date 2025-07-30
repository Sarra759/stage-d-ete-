import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminComponent } from './admin.component';
import {AdminDashboardComponent} from "./dashboard/admin-dashboard/admin-dashboard.component";
import {UsersComponent} from "./users/users/users.component";
import {FormationsComponent} from "../formations/formations.component";
import {FormationDetailsComponent} from "../formation-details/formation-details.component";
import {AdminFormationDetailsComponent} from "./formation-details/formation-details/AdminFormationDetailsComponent";
import {AdminaddCourseComponent} from "./adminadd-course/adminadd-course/adminadd-course.component";
import {AdminaddformationComponent} from "./adminaddformation/adminaddformation/adminaddformation.component";
import {OperatorAccessCalendarComponent} from "./operator-access-calendar/operator-access-calendar.component";
import {EditFormationModalComponent} from "./edit-formation-modal/edit-formation-modal/edit-formation-modal.component";
import {ProfilComponent} from "./profil/profil.component";

const routes: Routes = [
  {
    path: '',
    component: AdminComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'users', component: UsersComponent },
      { path: 'formations', component: FormationsComponent },
      { path: 'formation/:id', component: AdminFormationDetailsComponent },
      { path:  'adminadd-course', component: AdminaddCourseComponent },
      { path:  'create-formation', component: AdminaddformationComponent },
      { path: 'operateurs', component: OperatorAccessCalendarComponent },
      { path: 'edit-formation/:id', component: EditFormationModalComponent },
      { path: 'profile', component: ProfilComponent },

    ]
  }
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }
