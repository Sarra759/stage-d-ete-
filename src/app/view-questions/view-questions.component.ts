import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {QuestionService,Question} from "../services/questions.service";
import Swal from "sweetalert2";


@Component({
  selector: 'app-view-questions',
  templateUrl: './view-questions.component.html',
  styleUrls: ['./view-questions.component.css'],
  encapsulation: ViewEncapsulation.None  // 👈 Ajout essentiel ici

})
export class ViewQuestionsComponent implements OnInit{
  qid:any ;
  qTitle:any;
  formationId!: number;  // ← ajouté

  questions: Question[] = [];
  loading = true;
// ✅ Now Angular knows the structure
constructor(
  private _route: ActivatedRoute,
  private _question:QuestionService,
  private route: ActivatedRoute
){}

  ngOnInit(): void {
    this.qid = this._route.snapshot.params['qid'];
    this.qTitle = this._route.snapshot.params['title'];
    this.formationId = +this._route.snapshot.queryParams['formationId'];

    this._question.getQuestionsOfQuiz(this.qid).subscribe({
      next: (data: Question[]) => {
        console.log("✅ Questions loaded:", data);
        this.questions = data;
        this.loading = false;
      },
      error: (error: any) => {
        console.error("❌ Error loading questions:", error);
        this.loading = false;
      }
    });

  }

  // Method to delete a question
  deleteQuestion(quesId: number): void {
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {
        this._question.deleteQuestion(quesId).subscribe({
          next: () => {
            // Remove the question from the local list after successful deletion
            this.questions = this.questions.filter(q => q.questId !== quesId);
            Swal.fire(
              'Deleted!',
              'The question has been deleted.',
              'success'
            );
          },
          error: (error: any) => {
            console.error("❌ Error deleting question:", error);
            Swal.fire(
              'Error!',
              'There was an error deleting the question.',
              'error'
            );
          }
        });
      }
    });
  }


}
