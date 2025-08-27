import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {QuestionService,Question} from "../services/questions.service";
import Swal from "sweetalert2";
import {QuizService} from "../services/quiz.service";
import { marked } from 'marked';

@Component({
  selector: 'app-view-questions',
  templateUrl: './view-questions.component.html',
  styleUrls: ['./view-questions.component.css'],
  encapsulation: ViewEncapsulation.None  // 👈 Ajout essentiel ici
})
export class ViewQuestionsComponent implements OnInit{
  chatMessages: { from: 'me' | 'ia'; text: string, html?: string }[] = [];
  loadingIA: boolean = false;

  qid:any ;
  qTitle:any;
  formationId!: number;  // ← ajouté

  questions: Question[] = [];
  loading = true;
// ✅ Now Angular knows the structure
constructor(
  private _route: ActivatedRoute,
  private _question:QuestionService,
  private quizService: QuizService,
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

    this.quizService.getChatHistory(this.formationId).subscribe({
      next: (history: any[]) => {
        this.chatMessages = history.map(msg => {
          let html: string | undefined;

          try {
            const parsed = JSON.parse(msg.text);
            if (parsed && parsed.questions) {
              html = this.formatQuiz(parsed);
            }
          } catch (e) {}

          if (!html) {
            html = marked(msg.text) as string;
          }

          return {
            from: msg.fromUserName && msg.fromUserName.toLowerCase() === "ia" ? 'ia' : 'me',
            text: msg.text,
            html
          };
        });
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

  userMessage: string = '';

  sendToIA() {
    if (!this.userMessage.trim()) return;

    const msg = this.userMessage;

    // 👉 Ajouter le message utilisateur
    this.chatMessages.push({ from: 'me', text: msg });

    // 👉 Sauvegarder côté backend (utilisateur connecté)
    const userId = Number(sessionStorage.getItem("userId"));
    const userName = sessionStorage.getItem("name") || "Utilisateur";
    this.quizService.saveChatMessage(this.formationId, userId, userName, msg).subscribe();

    // Reset champ input
    this.userMessage = '';
    this.loadingIA = true;

    // 👉 Appeler l’IA
    this.quizService.chatWithIA(this.formationId, msg).subscribe({
      next: (reply: string) => {
        this.loadingIA = false;

        let parsed: any;
        try {
          parsed = JSON.parse(reply);
        } catch (e) {
          parsed = null;
        }

        if (parsed && parsed.questions) {
          const html = this.formatQuiz(parsed);
          this.chatMessages.push({ from: 'ia', text: reply, html });

          // 👉 Sauvegarde en base (IA)
          this.quizService.saveChatMessage(this.formationId, null, "IA", reply).subscribe();
        } else {
          const html = marked(reply) as string;
          this.chatMessages.push({ from: 'ia', text: reply, html });

          // 👉 Sauvegarde en base (IA)
          this.quizService.saveChatMessage(this.formationId, null, "IA", reply).subscribe();
        }
      },
      error: () => {
        this.chatMessages.push({
          from: 'ia',
          text: "❌ Impossible de contacter l’IA."
        });
      }
    });
  }
  formatQuiz(quizJson: any): string {
    let html = "<h4>Questions proposées :</h4><ol>";
    quizJson.questions.forEach((q: any, idx: number) => {
      html += `<li><b>${q.content}</b><br/>`;

      if (q.type === "MULTIPLE_CHOICE") {
        html += "<ul>";
        q.options.forEach((opt: string) => {
          // ✅ On marque la bonne réponse
          if (opt === q.answer) {
            html += `<li><b style="color:green;">✔ ${opt}</b></li>`;
          } else {
            html += `<li>${opt}</li>`;
          }
        });
        html += "</ul>";
      }

      if (q.type === "TRUE_FALSE") {
        html += `<i>Réponse attendue : <b style="color:green;">${q.answer}</b></i>`;
      }

      // 👉 Ici je ferme correctement avec "
      html += "</li><br/>";
    });
    html += "</ol>";
    return html;
  }
}
