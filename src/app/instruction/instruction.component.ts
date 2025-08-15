import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { QuizService, Quiz } from '../services/quiz.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-instruction',
  templateUrl: './instruction.component.html',
  styleUrls: ['./instruction.component.css']
})
export class InstructionComponent implements OnInit {
  qid!: number;
  quiz!: Quiz | undefined;
  durationMinutes = 0;
  marksPerQuestion = 0;
  formationId!: number;
  hasViewedFormation = false; // ou true si déjà vue
  userRole = localStorage.getItem('role') || ''; // ex: 'Cadre', 'Operateur', ...

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private quizService: QuizService
  ) {}

  ngOnInit(): void {
    this.qid = Number(this.route.snapshot.params['qid']);

    // 1) Essayer de récupérer l’objet passé par Router state (depuis Quizglobal)
    const st = history.state as { quiz?: Quiz; formationId?: number };
    if (st?.quiz && st.quiz.qid === this.qid) {
      this.quiz = st.quiz;
      this.formationId = Number(st.formationId ?? st.quiz?.formation?.id ?? 0);
      this.computeDerived(this.quiz);
      return;
    }

    // 2) Fallback: garder ton code actuel (utile pour le flux "par section")
    this.quizService.getQuiz(this.qid).subscribe({
      next: (data: Quiz) => {
        this.quiz = data;
        this.formationId = Number(data?.formation?.id ?? 0);
        this.computeDerived(data);
      },
      error: (err) => {
        console.error('❌ Erreur lors du chargement du quiz', err);
        // ici pas de crash UI grâce au *ngIf dans le template
      }
    });
  }

  private computeDerived(q: Quiz) {
    const n = Number(q.numberOfQuestions);
    const max = Number(q.maxMarks);
    this.durationMinutes = Number.isFinite(n) && n > 0 ? n * 2 : 0;
    this.marksPerQuestion = Number.isFinite(max) && Number.isFinite(n) && n > 0 ? max / n : 0;
  }

  startQuiz() {
    Swal.fire({
      title: 'Do you want to start the quiz ?',
      showCancelButton: true,
      confirmButtonText: 'Start',
      icon: 'info',
    }).then((result) => {
      if (result.isConfirmed) {
        this.router.navigate(['/start', this.qid], {
          queryParams: { formationId: this.formationId }
        });
      }
    });
  }
}
