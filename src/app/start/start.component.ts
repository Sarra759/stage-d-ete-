import { Component, OnInit } from '@angular/core';
import { LocationStrategy } from '@angular/common';
import {ActivatedRoute} from "@angular/router";
import {Question, QuestionService} from "../services/questions.service";
import Swal from "sweetalert2";
import { ChangeDetectorRef } from '@angular/core'; // 🔥 ajoute cette ligne tout en haut

@Component({
  selector: 'app-start',
  templateUrl: './start.component.html',
  styleUrls: ['./start.component.css']
})
export class StartComponent implements OnInit {

  qid: number = 0; // ✅ Typage explicite
  questions: Question[] = [];
  marksGot = 0;
  correctAnswers = 0;
  attempted = 0;
  isSubmit = false;
  timer: any;
  formationId: number = 0;

  constructor(
    private locationSt: LocationStrategy,
    private _route: ActivatedRoute,
    private _question: QuestionService,
    private cdr: ChangeDetectorRef // 🔥 ajoute ceci ici

  ) {
  }

  ngOnInit(): void {
    this.preventBackButton();
    this._route.queryParams.subscribe(params => {
      const fid = params['formationId'];
      if (fid) {
        this.formationId = +fid;
        console.log('✅ formationId récupéré depuis queryParams :', this.formationId);
      } else {
        console.warn('⚠️ Aucun formationId trouvé dans les queryParams.');
      }
    });

    // ✅ Sécurisé avec vérification
    const qidParam = this._route.snapshot.paramMap.get('qid');
    if (qidParam) {
      this.qid = +qidParam; // Convertir en number
    }

    console.log('qid récupéré dans StartComponent :', this.qid);
    this.loadQuestions();
  }

  loadQuestions(): void {
    this._question.getQuestionsOfQuizForTest(this.qid).subscribe(
      (data: Question[]) => {
        this.questions = data;
        this.timer = this.questions.length * 2 * 60;
        this.questions.forEach(q => {
          q.givenAnswer = '';
        });
        console.log(this.questions)

        this.startTimer();
      },
      (error) => {
        console.log(error);
        Swal.fire("Error", "Error in loading questions of quiz", 'error');
      }
    );
  }

  logChange(index: number, value: string | undefined): void {
    console.log(`Question ${index + 1} sélectionnée :`, value);
  }

  trackByQuestionId(index: number, item: Question): number {
    return item.questId;
  }

  preventBackButton(): void {
    history.pushState(null, '', location.href);
    this.locationSt.onPopState(() => {
      history.pushState(null, '', location.href);
    });
  }

  formatQuestion(content: string, index: number): string {
    const clean = content?.replace(/<p>/g, '').replace(/<\/p>/g, '').trim() ?? '';
    return `<b style="color:#3f51b5;">Q ${index + 1})</b> ${clean}`;
  }

  selectedAnswers: string[] = []; // PAS boolean[]

  submitQuiz(): void {
    Swal.fire({
      title: 'Do you want to submit the quiz?',
      showCancelButton: true,
      confirmButtonText: 'Submit',
      cancelButtonText: 'Cancel',
      icon: 'info',
    }).then((result) => {
      if (result.isConfirmed) {
        this.evalQuiz(); // 👉 Appel ici
      }
    });
  }


  getOptions(q: Question): string[] {
    return [q.option1, q.option2, q.option3, q.option4].filter((o): o is string => !!o);
  }


  startTimer() {
    let t: any = window.setInterval(() => {
      if (this.timer <= 0) {
        this.evalQuiz(); // d'abord évaluer
        clearInterval(t); // ensuite arrêter le timer
      } else {
        this.timer--;
      }
    }, 1000);
  }

  getFormattedTime() {
    let mm = Math.floor(this.timer/60)
    let ss=this.timer-mm*60;
    return `${mm}min: ${ss} sec`;

}
  evalQuiz() {
    const userId = Number(sessionStorage.getItem('userId')); // Assure-toi que c’est bien stocké dans le sessionStorage

    this._question.evalQuiz(this.questions, userId).subscribe(
      (data: any) => {
        console.log(data);
        this.marksGot = data.marksGot;
        this.correctAnswers = data.correctAnswers;
        this.attempted = data.attempted;
        this.isSubmit = true;
      },
      (error) => {
        console.log(error);
        Swal.fire('Error', 'Could not evaluate quiz. Try again later.', 'error');
      }
    );
  }


}
