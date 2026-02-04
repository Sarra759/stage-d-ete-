import { NgModule } from '@angular/core';
import {CommonModule, NgForOf, NgIf} from '@angular/common';

import { AdminRoutingModule } from './admin-routing.module';
import { AdminComponent } from './admin.component';
import { AdminDashboardComponent } from './dashboard/admin-dashboard/admin-dashboard.component';
import { SidebarComponent } from './sidebar/sidebar.component';
import { MatTableModule } from '@angular/material/table';

import { HttpClientModule, HttpClient } from '@angular/common/http';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { UsersComponent } from './users/users/users.component';
import { FormationsAdminComponent } from './formations/formations/formationsAdmin.component';
import { AdminFormationDetailsComponent } from './formation-details/formation-details/AdminFormationDetailsComponent';
import {MatIconModule} from "@angular/material/icon";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import { AdminaddCourseComponent } from './adminadd-course/adminadd-course/adminadd-course.component';
import { AdminaddformationComponent } from './adminaddformation/adminaddformation/adminaddformation.component';
import {OperatorAccessCalendarComponent} from "./operator-access-calendar/operator-access-calendar.component";
import { FullCalendarModule } from '@fullcalendar/angular';
import {ScheduleModule,RecurrenceEditorModule,DayService,WeekService,MonthService,MonthAgendaService} from "@syncfusion/ej2-angular-schedule";
import { EditFormationModalComponent } from './edit-formation-modal/edit-formation-modal/edit-formation-modal.component';
import {MatListModule} from "@angular/material/list";
import {MatCardModule} from "@angular/material/card";
import { ProfilComponent } from './profil/profil.component';
import {MatMenuModule} from "@angular/material/menu";
import {MatInputModule} from "@angular/material/input";
import {MatSelectModule} from "@angular/material/select";
import {MatProgressBarModule} from "@angular/material/progress-bar";
import { AddsectionComponent } from './addsection/addsection.component';
import {CKEditorModule} from "@ckeditor/ckeditor5-angular";
import { CoursesComponent } from './courses/courses.component';
import { NotificationsComponent } from './notifications/notifications.component';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import {MatPaginatorModule} from "@angular/material/paginator";
import { MatOptionModule } from '@angular/material/core';
import { MatCheckboxModule } from '@angular/material/checkbox';

import { MatFormFieldModule } from '@angular/material/form-field';
import {MatLegacyChipsModule} from "@angular/material/legacy-chips";
import {MatSortModule} from "@angular/material/sort";
import { QuizComponent } from './quiz/quiz.component';
import { OperateurslistComponent } from './operateurslist/operateurslist.component';
import {MatProgressSpinnerModule} from "@angular/material/progress-spinner";
import {MatDialogModule} from "@angular/material/dialog";
import {MatSidenavModule} from "@angular/material/sidenav";
import { MytrainingComponent } from './mytraining/mytraining.component';
import { HistoryadminComponent } from './historyadmin/historyadmin.component';
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}
@NgModule({
  declarations: [
    AdminComponent,
    AdminDashboardComponent,
    SidebarComponent,
    UsersComponent,
    FormationsAdminComponent,
    AdminFormationDetailsComponent,
    AdminaddCourseComponent,
    AdminaddformationComponent,
    OperatorAccessCalendarComponent,
    EditFormationModalComponent,
    ProfilComponent,
    AddsectionComponent,
    CoursesComponent,
    NotificationsComponent,
    QuizComponent,
    OperateurslistComponent,
    MytrainingComponent,
    HistoryadminComponent
  ],
  imports: [
    CommonModule,
    AdminRoutingModule,
    HttpClientModule,
    FullCalendarModule,
    ScheduleModule, RecurrenceEditorModule,
    MatTableModule,
    MatButtonModule,
    MatTooltipModule,
    MatDividerModule,
    MatFormFieldModule,
    MatCheckboxModule,
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient]
      }
    }),
    MatIconModule,
    FormsModule,
    NgIf,
    FormsModule,
    NgForOf,
    NgIf,
    ReactiveFormsModule, MatListModule, MatCardModule, MatMenuModule, MatInputModule, MatSelectModule, MatProgressBarModule, CKEditorModule, MatPaginatorModule, MatLegacyChipsModule, MatSortModule, MatProgressSpinnerModule, MatDialogModule, MatSidenavModule

  ],
  providers:[DayService,WeekService,MonthService,MonthAgendaService],

})
export class AdminModule { }
