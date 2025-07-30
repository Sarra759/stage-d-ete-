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
import { FormationsComponent } from './formations/formations/formations.component';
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
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}
@NgModule({
  declarations: [
    AdminComponent,
    AdminDashboardComponent,
    SidebarComponent,
    UsersComponent,
    FormationsComponent,
    AdminFormationDetailsComponent,
    AdminaddCourseComponent,
    AdminaddformationComponent,
    OperatorAccessCalendarComponent,
    EditFormationModalComponent,
    ProfilComponent
  ],
  imports: [
    CommonModule,
    AdminRoutingModule,
    HttpClientModule,
    FullCalendarModule,
    ScheduleModule, RecurrenceEditorModule,
    MatTableModule,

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
    ReactiveFormsModule, MatListModule, MatCardModule, MatMenuModule

  ],
  providers:[DayService,WeekService,MonthService,MonthAgendaService],

})
export class AdminModule { }
