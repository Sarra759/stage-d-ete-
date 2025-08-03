import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { QuestionService, Question } from '../services/questions.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-edit-question',
  templateUrl: './edit-question.component.html',
  styleUrls: ['./edit-question.component.css']
})
export class EditQuestionComponent implements OnInit {
  qid: number = 0;
  quesId: number = 0;
  formationId!: number;  // ← à ajouter

  question: Question = {
    questId: 0,
    content: '',
    quiz: {
      qid: 0,
      title: '',
      description: '',
      maxMarks: '',
      numberOfQuestions: '',
      active: false
    }
  };

  public Editor: any;

  public editorConfig = {
    simpleUpload: {
      uploadUrl: 'http://localhost:8088/question/upload-image',
    }
  };

  constructor(
    private _route: ActivatedRoute,
    private _router: Router,
    private _questionService: QuestionService
  ) {}

  ngOnInit(): void {
    this.Editor = (window as any).ClassicEditor;

    if (!this.Editor) {
      console.error('ClassicEditor is not defined in window.');
    }
    this.formationId = +this._route.snapshot.queryParams['formationId'];

    this.qid = +this._route.snapshot.params['qid'];
    this.quesId = +this._route.snapshot.params['quesId'];

    this._questionService.getQuestion(this.quesId).subscribe({
      next: (data: Question) => {
        this.question = data;
      },
      error: (error) => {
        console.error("Error loading question:", error);
        Swal.fire('Error!', 'Unable to load the question details.', 'error');
      }
    });
  }

  updateQuestion(): void {
    console.log('Question envoyée :', this.question);

    // 🛠️ Corrige le qid ici
    if (!this.question.quiz.qid) {
      this.question.quiz.qid = this.qid; // récupéré depuis l'URL
    }

    // ⚠️ Ici tu peux garder tous les champs si le backend les attend
    this._questionService.updateQuestion(this.question).subscribe({
      next: () => {
        Swal.fire('Success!', 'The question has been updated.', 'success').then(() => {
          this._router.navigate(
            ['/view-questions', this.qid, this.question.quiz.title],
            { queryParams: { formationId: this._route.snapshot.queryParams['formationId'] } }
          );        });
      },
      error: (error) => {
        console.error("Error updating question:", error);
        Swal.fire('Error!', 'Unable to update the question.', 'error');
      }
    });
  }

}
