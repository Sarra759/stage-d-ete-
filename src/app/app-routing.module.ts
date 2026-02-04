import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { LoginComponent } from './login/login.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { SignupComponent } from './signup/signup.component';
import { MyCoursesComponent } from './my-courses/my-courses.component';
import { FormationDetailsComponent } from './formation-details/formation-details.component';
import { AddCourseComponent } from './add-course/add-course.component';
import {FormationsComponent} from "./formations/formations.component";
import {AuthGuard} from "./auth.guard";
import {AddQuizComponent} from "./add-quiz/add-quiz.component";
import {UpdateQuizComponent} from "./update-quiz/update-quiz.component";
import {ViewQuestionsComponent} from "./view-questions/view-questions.component";
import {AddQuestionComponent} from "./add-question/add-question.component";
import {CreateFormationComponent} from "./create-formation/create-formation.component";
import {EditQuestionComponent} from "./edit-question/edit-question.component";
import {InstructionComponent} from "./instruction/instruction.component";
import {StartComponent} from "./start/start.component";
import { FormateurQuizResultsComponent } from './formateur-quiz-results/formateur-quiz-results.component';
import {Notification1Component} from "./notification1/notification1.component";
import {QuizglobalComponent} from "./quizglobal/quizglobal.component";
import {MyquizzesComponent} from "./myquizzes/myquizzes.component";
import {CertificatComponent} from "./certificat/certificat.component";
import { HistoryComponent } from './history/history.component';
import {EditFormationComponent} from "./edit-formation/edit-formation.component";



const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  { path: 'home', component: HomeComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'formation', component: FormationsComponent },
  { path: 'create-formation', component: CreateFormationComponent },
  { path: 'formation/:id', component: FormationDetailsComponent },
  { path: 'add-course', component: AddCourseComponent },
  { path: 'my-courses', component: MyCoursesComponent },
  { path: 'quizzes/:id', component: AddQuizComponent },
  { path: 'quiz/:qid', component: UpdateQuizComponent },
  { path: 'view-questions/:qid/:title', component: ViewQuestionsComponent },
  { path: 'add-question/:qid/:title', component: AddQuestionComponent },
  { path: 'edit-question/:qid/:quesId/:title', component: EditQuestionComponent },
  { path: 'instructions/:qid', component: InstructionComponent },
  { path: 'start/:qid', component: StartComponent },
  { path: 'quiz/:quizId/results', component: FormateurQuizResultsComponent },
  { path: 'notifications', component: Notification1Component },
  { path: 'quizzes', component: QuizglobalComponent },
  { path: 'my-quizzes', component: MyquizzesComponent },
  { path: 'certificats', component: CertificatComponent },
  { path: 'formateur-results/:quizId', component: FormateurQuizResultsComponent },
  { path: 'quiz-result/:resultId', component: FormateurQuizResultsComponent },
  { path: 'history', component: HistoryComponent },
  { path: 'formation/edit/:id', component: EditFormationComponent },
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule),
    canActivate: [AuthGuard],
    data: { roles: ['ADMIN'] }
  },
];



@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
