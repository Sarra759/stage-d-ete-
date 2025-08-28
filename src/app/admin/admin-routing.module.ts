import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminComponent } from './admin.component';
import {AdminDashboardComponent} from "./dashboard/admin-dashboard/admin-dashboard.component";
import {UsersComponent} from "./users/users/users.component";
import {FormationsComponent} from "../formations/formations.component";
import {FormationDetailsComponent} from "../formation-details/formation-details.component";
import {AdminFormationDetailsComponent} from "./formation-details/formation-details/AdminFormationDetailsComponent";
import {AdminaddformationComponent} from "./adminaddformation/adminaddformation/adminaddformation.component";
import {OperatorAccessCalendarComponent} from "./operator-access-calendar/operator-access-calendar.component";
import {EditFormationModalComponent} from "./edit-formation-modal/edit-formation-modal/edit-formation-modal.component";
import {ProfilComponent} from "./profil/profil.component";
import {FormationsAdminComponent} from "./formations/formations/formationsAdmin.component";
import {AddsectionComponent} from "./addsection/addsection.component";
import {AddCourseComponent} from "../add-course/add-course.component";
import {AdminaddCourseComponent} from "./adminadd-course/adminadd-course/adminadd-course.component";
import {NotificationsComponent} from "./notifications/notifications.component";
import {QuizComponent} from "./quiz/quiz.component";
import {OperateurslistComponent} from "./operateurslist/operateurslist.component";
import {MytrainingComponent} from "./mytraining/mytraining.component";
import {HistoryadminComponent} from "./historyadmin/historyadmin.component";

const routes: Routes = [
  {
    path: '',
    component: AdminComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'users', component: UsersComponent },
      { path: 'formations', component: FormationsAdminComponent },
      { path: 'formation/:id', component: AdminFormationDetailsComponent },
      { path:  'create-formation', component: AdminaddformationComponent },
      { path: 'operateurs', component: OperatorAccessCalendarComponent },
      { path: 'edit-formation/:id', component: EditFormationModalComponent },
      { path: 'profile', component: ProfilComponent },
      { path: 'adminadd-course', component: AddsectionComponent },
      { path: 'adminadd-course1', component: AdminaddCourseComponent },
      { path: 'notifications', component: NotificationsComponent },
      { path: 'quiz-reports', component: QuizComponent },
      { path: 'operateur', component: OperateurslistComponent },
      { path: 'my-trainings', component: MytrainingComponent },
      { path: 'history', component: HistoryadminComponent },


    ]
  }
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }
