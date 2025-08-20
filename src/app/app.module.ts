import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ReactiveFormsModule} from '@angular/forms';
import { NgForOf, NgIf } from '@angular/common';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

// Composants principaux
import { LoginComponent } from './login/login.component';
import { HomeComponent } from './home/home.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { SignupComponent } from './signup/signup.component';

import { MyCoursesComponent } from './my-courses/my-courses.component';
import { FormationDetailsComponent } from './formation-details/formation-details.component';
import { AddCourseComponent } from './add-course/add-course.component';

import { FormationsComponent } from './formations/formations.component';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatSnackBarModule} from '@angular/material/snack-bar';
import  {MatToolbarModule} from '@angular/material/toolbar';
import {CKEditorModule} from "@ckeditor/ckeditor5-angular";
import { SafeUrlPipe } from './pipes/safe-url.pipe';  // 👈 importe le pipe
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthInterceptor } from './interceptors/auth.interceptor';
import { FormsModule } from '@angular/forms';
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}
// 📦 Angular Material Modules
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatBadgeModule } from '@angular/material/badge';
import { MatChipsModule } from '@angular/material/chips';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatGridListModule } from '@angular/material/grid-list';
import {AuthGuard} from "./auth.guard";
import {MatTabsModule} from "@angular/material/tabs";
import {FilterPipe} from "./filter.pipe";
import {MatMenuModule} from "@angular/material/menu";
import { ScheduleModule, RecurrenceEditorModule } from '@syncfusion/ej2-angular-schedule';
import {MatOptionModule} from "@angular/material/core";
import {MatSelectModule} from "@angular/material/select";
import { AddQuizComponent } from './add-quiz/add-quiz.component';
import { UpdateQuizComponent } from './update-quiz/update-quiz.component';
import { ViewQuestionsComponent } from './view-questions/view-questions.component';
import { AddQuestionComponent } from './add-question/add-question.component';
import { CreateFormationComponent } from './create-formation/create-formation.component';
import { EditQuestionComponent } from './edit-question/edit-question.component';
import {MatRadioModule} from "@angular/material/radio";
import { InstructionComponent } from './instruction/instruction.component';
import { StartComponent } from './start/start.component';
import{ MatProgressSpinnerModule} from "@angular/material/progress-spinner";
import {NgxUiLoaderHttpModule, NgxUiLoaderModule} from "ngx-ui-loader";
import { FormateurQuizResultsComponent } from './formateur-quiz-results/formateur-quiz-results.component';
import {MatTableModule} from "@angular/material/table";
import {MatPaginatorModule} from "@angular/material/paginator";
import { ToastrModule } from 'ngx-toastr';
import { Notification1Component } from './notification1/notification1.component';
import { QuizglobalComponent } from './quizglobal/quizglobal.component';
import { MyquizzesComponent } from './myquizzes/myquizzes.component';
import { CertificatComponent } from './certificat/certificat.component';
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { HistoryComponent } from './history/history.component';
import { CreateCourseComponent } from './create-course/create-course.component';
import { EditFormationComponent } from './edit-formation/edit-formation.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    HomeComponent,
    ForgotPasswordComponent,
    SignupComponent,

    MyCoursesComponent,
    FormationDetailsComponent,
    AddCourseComponent,
    SafeUrlPipe ,// 👈 ajoute le pipe ici

    FormationsComponent,
    FilterPipe,
    AddQuizComponent,
    UpdateQuizComponent,
    ViewQuestionsComponent,
    CreateFormationComponent,
    AddQuestionComponent,
    EditQuestionComponent,
    InstructionComponent,
    StartComponent,
    FormateurQuizResultsComponent,
    Notification1Component,
    QuizglobalComponent,
    MyquizzesComponent,
    CertificatComponent,
    HistoryComponent,
    CreateCourseComponent,
    EditFormationComponent,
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
        MatSnackBarModule,
        MatSlideToggleModule,
        // ✅ Material modules
        MatSidenavModule,
        CKEditorModule,
        MatProgressSpinnerModule,
        MatListModule,
        MatIconModule,
        MatButtonModule,
        MatToolbarModule,
        MatCardModule,
      PdfViewerModule,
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
        FormsModule,
        NgxUiLoaderModule,
      ToastrModule.forRoot({
        positionClass: 'toast-bottom-right',
        timeOut: 0,              // pas de fermeture automatique
        extendedTimeOut: 0,      // pas de fermeture après hover
        tapToDismiss: false,     // clic sur le toast ne le ferme pas
        closeButton: true,       // bouton X pour fermer
        progressBar: true,
        preventDuplicates: true
      }),
        MatIconModule,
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
        ScheduleModule, RecurrenceEditorModule, MatProgressSpinnerModule, MatOptionModule, MatSelectModule, MatRadioModule, MatTableModule, MatPaginatorModule,
    ],
  providers: [
    AuthGuard,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
