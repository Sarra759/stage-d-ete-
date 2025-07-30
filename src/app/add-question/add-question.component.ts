import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";

@Component({
  selector: 'app-add-question',
  templateUrl: './add-question.component.html',
  styleUrls: ['./add-question.component.css']
})
export class AddQuestionComponent  implements  OnInit{
qid :any;
constructor(private _route:ActivatedRoute) {

}

  question = {
    quiz: {},
    content: '',
    option1: '',
    option2: '',
    option3: '',
    option4: '',
    answer: ''
  };
  ngOnInit(): void {
    this.qid = this._route.snapshot.params['qid'];  // ✅ Use bracket notation
    console.log(this.qid);
  }
}

