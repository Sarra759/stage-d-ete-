import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {QuestionService,Question} from "../services/questions.service";


@Component({
  selector: 'app-view-questions',
  templateUrl: './view-questions.component.html',
  styleUrls: ['./view-questions.component.css']
})
export class ViewQuestionsComponent implements OnInit{
  qid:any ;
  qTitle:any;
  questions: Question[] = []; // ✅ Now Angular knows the structure
constructor(
  private _route: ActivatedRoute,
  private _question:QuestionService
){}

  ngOnInit(): void {
    this.qid = this._route.snapshot.params['qid'];
    this.qTitle = this._route.snapshot.params['title'];

    this._question.getQuestionsOfQuiz(this.qid).subscribe({
      next: (data: Question[]) => {
        console.log("✅ Questions loaded:", data);
        this.questions = data;
      },
      error: (error: any) => {
        console.error("❌ Error loading questions:", error);
      }
    });
  }

}
