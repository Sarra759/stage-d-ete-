// quizglobal.component.ts
import { Component, OnInit } from '@angular/core';
import { forkJoin, map, of, switchMap } from 'rxjs';
import { QuizService, Quiz } from '../services/quiz.service';
import { FormationService } from '../services/formation.service';
import { Formation } from '../models/formation';
import {Router} from "@angular/router";

@Component({
  selector: 'app-quizglobal',
  templateUrl: './quizglobal.component.html',
  styleUrls: ['./quizglobal.component.css']
})
export class QuizglobalComponent implements OnInit {
  myQuizzes: Quiz[] = [];
  otherQuizzes: Quiz[] = [];
  loading = true;
  error: string | null = null;

  private readonly userId = Number(sessionStorage.getItem('userId'));

  constructor(
    private quizService: QuizService,
    private formationService: FormationService,
    private router: Router,                 // 👈 injecte Router

  ) {}

  trackByQid = (_: number, q: Quiz) => q?.qid ?? _;

  ngOnInit(): void {
    forkJoin({
      // 1) toutes les formations (pour boucler et appeler /global/visible)
      all: this.formationService.getAllFormations(),   // Observable<Formation[]>
      // 2) MES formations (où je suis formateur assigné ou créateur)
      mine: this.formationService.getMyCourses(this.userId) // ou getLightFormationsByUser(this.userId)
    })
      .pipe(
        switchMap(({ all, mine }) => {
          const allIds = (all ?? [])
            .map(f => f?.id)
            .filter((id): id is number => typeof id === 'number');

          const myIds = new Set<number>(
            (mine ?? [])
              .map(f => f?.id)
              .filter((id): id is number => typeof id === 'number')
          );

          const calls = allIds.map(id =>
            this.quizService.getVisibleGlobalQuizByFormation(id, this.userId) // Observable<Quiz[]>
          );

          return calls.length ? forkJoin(calls) : of<Quiz[][]>([]);
        }),
        map(lists => lists.flat().filter((q): q is Quiz => !!q))
      )
      .subscribe({
        next: (qs) => {
          // reconstitue l'ensemble de mes IDs (à nouveau, pour ce scope)
          // si tu veux éviter un 2e appel, garde myIds dans une variable externe
          // mais ici on va refaire proprement :
          this.formationService.getMyCourses(this.userId).subscribe(myFs => {
            const myIds = new Set<number>(
              (myFs ?? [])
                .map(f => f?.id)
                .filter((id): id is number => typeof id === 'number')
            );

            this.myQuizzes = qs.filter(q => {
              const fid = q?.formation?.id;
              return typeof fid === 'number' && myIds.has(fid);
            });

            this.otherQuizzes = qs.filter(q => {
              const fid = q?.formation?.id;
              return !(typeof fid === 'number' && myIds.has(fid));
            });

            this.loading = false;
          });
        },
        error: _ => { this.error = 'Erreur de chargement'; this.loading = false; }
      });
  }
  private key(prefix: string, qid?: number) {
    return `${prefix}:${this.userId}:${qid ?? 'NA'}`;
  }

  hasAttempted(q: Quiz) {
    return localStorage.getItem(this.key('attempted', q.qid)) === '1';
  }

// ✅ On peut démarrer tant que PAS déjà tenté
  canStart(q: Quiz) {
    return !this.hasAttempted(q);
  }

// appelé au clic "Start" dans la carte
  onStart(q: Quiz) {
    const id = q?.qid;
    if (id == null) return;

    // ❌ NE PAS mettre 'started' ici (ça grise le bouton trop tôt)
    // localStorage.setItem(this.key('started', id), '1');

    // Option A : garder l’écran d’instructions
    this.router.navigate(['/instructions', id], {
      state: { quiz: q, formationId: q.formation?.id }
    });

    // Option B : si tu veux aller DIRECTEMENT au quiz, remplace par :
    // this.router.navigate(['/start', id], { queryParams: { formationId: q.formation?.id }});
  }

}
