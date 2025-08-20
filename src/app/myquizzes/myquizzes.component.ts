import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { combineLatest, map } from 'rxjs';
import { QuizService, Quiz } from '../services/quiz.service';
import { FormationService } from '../services/formation.service';

declare const bootstrap: any;

type LightFormation = { id: number; title: string };

@Component({
  selector: 'app-myquizzes',
  templateUrl: './myquizzes.component.html',
  styleUrls: ['./myquizzes.component.css']
})
export class MyquizzesComponent implements OnInit {
  quizzes: Quiz[] = [];
  loading = true;
  error: string | null = null;

  @ViewChild('createOffcanvas') createOffcanvas!: ElementRef;
  createForm!: FormGroup;
  creating = false;

  myFormations: LightFormation[] = [];

  // Mode édition
  isEdit = false;
  editingQuiz: Quiz | null = null;

  private readonly userId = Number(sessionStorage.getItem('userId') ?? '0');
  formateurId: number = this.userId;  // ✅ ajout pour HTML

  constructor(
    private quizService: QuizService,
    private formationService: FormationService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    // 1) Mes quiz
    this.loadMyQuizzes();

    // 2) Formations éligibles
    combineLatest([
      this.formationService.getLightFormationsByUser(this.userId),
      this.quizService.getAllGlobalQuizzes(),
      this.quizService.getMyGlobalQuizzes(this.userId)
    ])
      .pipe(
        map(([forms, allGlobals, myGlobals]) => {
          const used = new Set<number>();
          [...(allGlobals || []), ...(myGlobals || [])].forEach((q: any) => {
            if (q && (q.global === undefined || q.global === true)) {
              const fid = Number(q?.formation?.id ?? q?.formationId);
              if (!isNaN(fid)) used.add(fid);
            }
          });

          const light: LightFormation[] = (forms || [])
            .map((f: any) => ({ id: Number(f?.id), title: f?.title }))
            .filter((f) => !isNaN(f.id));

          return light.filter((f) => !used.has(f.id));
        })
      )
      .subscribe({
        next: (fs) => { this.myFormations = fs; },
        error: (err) => { console.error(err); this.myFormations = []; }
      });

    // 3) Formulaire
    this.createForm = this.fb.group({
      formationId: [null, Validators.required],
      title: ['', [Validators.required, Validators.maxLength(120)]],
      description: [''],
      maxMarks: [100, [Validators.min(0)]],
      numberOfQuestions: [10, [Validators.min(0)]],
      active: [false],
    });
  }

  // ====== Offcanvas helpers ======
  private getOffcanvasInst() {
    try {
      if (!this.createOffcanvas?.nativeElement || typeof bootstrap === 'undefined') return null;
      return bootstrap.Offcanvas.getOrCreateInstance(this.createOffcanvas.nativeElement, { backdrop: true });
    } catch {
      return null;
    }
  }
  private showOffcanvas() { this.getOffcanvasInst()?.show?.(); }
  private hideOffcanvas() { this.getOffcanvasInst()?.hide?.(); }

  // ====== Chargement des quiz ======
  private loadMyQuizzes() {
    this.quizService.getMyGlobalQuizzes(this.userId).subscribe({
      next: (data) => { this.quizzes = data || []; this.loading = false; },
      error: (err) => { console.error(err); this.error = 'Erreur lors du chargement'; this.loading = false; }
    });
  }

  // ====== Création ======
  openCreate() {
    this.isEdit = false;
    this.editingQuiz = null;
    this.createForm.get('formationId')?.enable();

    this.createForm.reset({
      formationId: null,
      title: '',
      description: '',
      maxMarks: 100,
      numberOfQuestions: 10,
      active: false
    });

    this.showOffcanvas();
  }

  // ====== Edition ======
  openEdit(q: Quiz) {
    this.isEdit = true;
    this.editingQuiz = q;

    const currentFid = Number(q?.formation?.id);
    if (!isNaN(currentFid) && !this.myFormations.find(f => f.id === currentFid)) {
      this.myFormations = [{ id: currentFid, title: q?.formation?.title ?? '—' }, ...this.myFormations];
    }

    this.createForm.patchValue({
      formationId: currentFid || null,
      title: q?.title ?? '',
      description: q?.description ?? '',
      maxMarks: Number(q?.maxMarks ?? 0),
      numberOfQuestions: Number(q?.numberOfQuestions ?? 0),
      active: !!q?.active
    });

    this.createForm.get('formationId')?.disable();
    this.showOffcanvas();
  }

  // ====== Submit (création / édition) ======
  submitCreate(): void {
    if (this.createForm.invalid || this.creating) return;
    this.creating = true;

    const raw = this.createForm.getRawValue();
    const fidNum = Number(raw.formationId);
    const payload: Partial<Quiz> = {
      title: raw.title,
      description: raw.description,
      maxMarks: String(raw.maxMarks ?? ''),
      numberOfQuestions: String(raw.numberOfQuestions ?? ''),
      active: !!raw.active,
      global: true
    };

    if (!this.isEdit) {
      // CREATE
      this.quizService.createGlobalQuiz(fidNum, payload).subscribe({
        next: (created) => {
          this.quizzes = [created, ...this.quizzes];
          this.myFormations = this.myFormations.filter(f => f.id !== fidNum);
          this.creating = false;
          this.hideOffcanvas();
        },
        error: (err) => { console.error(err); this.creating = false; alert('Création échouée.'); }
      });
    } else {
      // UPDATE
      const q = this.editingQuiz!;
      this.quizService.updateGlobalQuiz(fidNum, { ...(payload as any), qid: q.qid }).subscribe({
        next: (updated) => {
          this.quizzes = this.quizzes.map(it => it.qid === updated.qid ? updated : it);
          this.creating = false;
          this.hideOffcanvas();
        },
        error: (err) => { console.error(err); this.creating = false; alert('Mise à jour échouée.'); }
      });
    }
  }

  // ====== Suppression ======
  // ====== Suppression ======
  onDeleteQuiz(qid?: number) {
    if (!qid) return;
    if (confirm("Voulez-vous vraiment supprimer ce quiz ?")) {
      this.quizService.deleteQuizG(qid).subscribe({
        next: () => this.loadMyQuizzes(),
        error: (err) => console.error("Erreur suppression quiz", err)
      });
    }
  }


}
