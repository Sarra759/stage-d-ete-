import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ReactiveFormsModule} from '@angular/forms';
import { NgForOf, NgIf } from '@angular/common';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

// Composants principaux
import { LoginComponent } from './login/login.component';
import { HomeComponent } from './home/home.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { SignupComponent } from './signup/signup.component';
import { AdminComponent } from './dashboard/admin/admin.component';
import { CadreComponent } from './dashboard/cadre/cadre.component';
import { OperateurComponent } from './dashboard/operateur/operateur.component';
import { CreateFormationComponent } from './create-formation/create-formation.component';
import { MyCoursesComponent } from './my-courses/my-courses.component';
import { FormationDetailsComponent } from './formation-details/formation-details.component';
import { AddCourseComponent } from './add-course/add-course.component';
import { AdminLayoutComponent } from './layouts/admin-layout/admin-layout.component';
import { CoursesComponent } from './dashboard/admin/courses/courses.component';
import { FeedbackComponent } from './dashboard/admin/feedback/feedback.component';
import { LessonsComponent } from './dashboard/admin/lessons/lessons.component';
import { StudentsComponent } from './dashboard/admin/students/students.component';
import { SettingsComponent } from './dashboard/admin/settings/settings.component';
import { FormationsComponent } from './formations/formations.component';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';

import { FormsModule } from '@angular/forms';
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}
// 📦 Angular Material Modules
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatBadgeModule } from '@angular/material/badge';
import { MatChipsModule } from '@angular/material/chips';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatGridListModule } from '@angular/material/grid-list';
import {AuthGuard} from "./auth.guard";
import {MatTabsModule} from "@angular/material/tabs";
import {MatInputModule} from "@angular/material/input";
import {FilterPipe} from "./filter.pipe";
import {MatMenuModule} from "@angular/material/menu";
import { ScheduleModule, RecurrenceEditorModule } from '@syncfusion/ej2-angular-schedule';
import {MatProgressSpinnerModule} from "@angular/material/progress-spinner";

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    HomeComponent,
    ForgotPasswordComponent,
    SignupComponent,
    AdminComponent,
    CadreComponent,
    OperateurComponent,
    CreateFormationComponent,
    MyCoursesComponent,
    FormationDetailsComponent,
    AddCourseComponent,
    AdminLayoutComponent,
    CoursesComponent,
    FeedbackComponent,
    LessonsComponent,
    StudentsComponent,
    SettingsComponent,
    FormationsComponent,
    FilterPipe
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    AppRoutingModule,
    HttpClientModule,
    ReactiveFormsModule,
    FormsModule,
    NgForOf,
    NgIf,
    MatDialogModule,


    // ✅ Material modules
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatToolbarModule,
    MatCardModule,
    MatProgressBarModule,
    MatBadgeModule,
    MatChipsModule,
    MatCheckboxModule,
    MatGridListModule,
    NgForOf,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatListModule,
    MatIconModule,
    FormsModule,
    NgIf,
    ReactiveFormsModule,
    HttpClientModule,
    TranslateModule.forRoot({
      defaultLanguage: 'fr',
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient]
      }
    }),
    MatTabsModule,
    MatInputModule,
    MatMenuModule,
    ScheduleModule, RecurrenceEditorModule, MatProgressSpinnerModule,
  ],
  providers: [AuthGuard],
  bootstrap: [AppComponent]
})
export class AppModule { }
