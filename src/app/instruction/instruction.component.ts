import { Component, OnInit } from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import { QuizService, Quiz } from '../services/quiz.service';
import Swal from "sweetalert2";

@Component({
  selector: 'app-instruction',
  templateUrl: './instruction.component.html',
  styleUrls: ['./instruction.component.css']
})
export class InstructionComponent implements OnInit {
  qid!: number;
  quiz!: Quiz;
  durationMinutes: number = 0;
  marksPerQuestion: number = 0;
  formationId!: number;  // ← ajouté

  constructor(
    private _route: ActivatedRoute,
    private _router:Router,
    private _quizService: QuizService
  ) {}

  ngOnInit(): void {
    const param = this._route.snapshot.params['qid'];
    this.formationId = +this._route.snapshot.queryParams['formationId'];

    if (param) {
      this.qid = Number(param);
      this._quizService.getQuiz(this.qid).subscribe({
        next: (data: Quiz) => {
          console.log('✅ Quiz reçu :', data);
          this.quiz = data;

          const numberOfQuestions = Number(data.numberOfQuestions);
          const maxMarks = Number(data.maxMarks);

          if (!isNaN(numberOfQuestions) && numberOfQuestions > 0) {
            this.durationMinutes = numberOfQuestions * 2;
            this.marksPerQuestion = !isNaN(maxMarks) ? maxMarks / numberOfQuestions : 0;
          } else {
            this.durationMinutes = 0;
            this.marksPerQuestion = 0;
          }
        },
        error: (err) => {
          console.error('❌ Erreur lors du chargement du quiz', err);
        }
      });
    } else {
      console.warn('❗ Aucun qid trouvé dans l’URL.');
    }
  }startQuiz() {
    Swal.fire({
      title: 'Do you want to start the quiz ?',
      showCancelButton: true,
      confirmButtonText: 'Start',
      denyButtonText: `Don't save`,
      icon: 'info',
    }).then((result) => {
      if (result.isConfirmed) {
        this._router.navigate(
          ['/start', this.qid],
          { queryParams: { formationId: this.formationId } } // ✅ syntaxe correcte ici
        );
      } else if (result.isDenied) {
        Swal.fire('Changes are not saved', '', 'info');
      }
    });
  }



}
