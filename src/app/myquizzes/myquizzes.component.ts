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

  constructor(
    private quizService: QuizService,
    private formationService: FormationService,
    private fb: FormBuilder
  ) {}
  ngOnInit(): void {
    // 1) Mes quiz
    this.quizService.getMyGlobalQuizzes(this.userId).subscribe({
      next: (data) => { this.quizzes = data || []; this.loading = false; },
      error: (err) => { console.error(err); this.error = 'Erreur lors du chargement'; this.loading = false; }
    });

    // --- helper pour extraire l'id formation quel que soit le shape du DTO
    const extractFid = (q: any): number | undefined => {
      const cand =
        q?.formation?.id ??
        q?.formationId ??
        q?.formation_id ??
        q?.formation?.fid;
      const n = Number(cand);
      return Number.isFinite(n) ? n : undefined;
    };
    const toNum = (v: any): number | undefined => {
      const n = Number(v);
      return Number.isFinite(n) ? n : undefined;
    };
    const toBool = (v: any) => v === true || v === 'true' || v === 1 || v === '1';

    // 2) Formations éligibles = MES formations - (toutes les formations déjà liées à un quiz global)
    combineLatest([
      this.formationService.getLightFormationsByUser(this.userId), // mes formations
      this.quizService.getAllGlobalQuizzes(),                      // tous les quiz globaux
      this.quizService.getMyGlobalQuizzes(this.userId)             // et les miens (fallback)
    ])
      .pipe(
        map(([forms, allGlobals, myGlobals]) => {
          // Construire l’ensemble des formations "déjà utilisées"
          const used = new Set<number>();
          [...(allGlobals || []), ...(myGlobals || [])].forEach((q: any) => {
            // si ton API renvoie quelques quiz non-globaux, on filtre par précaution
            if (q && (q.global === undefined || toBool(q.global))) {
              const fid = extractFid(q);
              if (fid !== undefined) used.add(fid);
            }
          });

          // Mes formations castées en number + filtrage
          const light: LightFormation[] = (forms || [])
            .map((f: any) => ({ id: toNum(f?.id), title: f?.title }))
            .filter((f): f is { id: number; title: string } => f.id !== undefined)
            .map(f => ({ id: f.id, title: f.title }));

          return light.filter(f => !used.has(f.id));
        })
      )
      .subscribe({
        next: (fs) => {
          this.myFormations = fs;
          // DEBUG (optionnel) : voir ce qui est filtré
          // console.log('eligible formations', fs);
        },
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
  private showOffcanvas() {
    this.getOffcanvasInst()?.show?.();
  }
  private hideOffcanvas() {
    this.getOffcanvasInst()?.hide?.();
  }

  // ====== Création ======
  openCreate() {
    this.isEdit = false;
    this.editingQuiz = null;

    // réactiver le select formation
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

    const toNum = (v: any): number | undefined => {
      const n = Number(v);
      return Number.isFinite(n) ? n : undefined;
    };

    const currentFid = toNum(q?.formation?.id);

    // Ajoute la formation actuelle si elle n'est pas dans la liste filtrée
    if (currentFid !== undefined && !this.myFormations.find(f => f.id === currentFid)) {
      this.myFormations = [{ id: currentFid, title: q?.formation?.title ?? '—' }, ...this.myFormations];
    }

    this.createForm.patchValue({
      formationId: currentFid ?? null,
      title: q?.title ?? '',
      description: q?.description ?? '',
      maxMarks: Number(q?.maxMarks ?? 0),
      numberOfQuestions: Number(q?.numberOfQuestions ?? 0),
      active: !!q?.active
    });

    // on ne change pas de formation en édition
    this.createForm.get('formationId')?.disable();

    this.showOffcanvas();
  }

  // ====== Submit (création / édition) ======
  formateurId: any;
  submitCreate(): void {
    if (this.createForm.invalid || this.creating) return;
    this.creating = true;

    const raw = this.createForm.getRawValue(); // inclut formationId même s'il est disabled en édition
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
      // --- CREATE ---
      this.quizService.createGlobalQuiz(fidNum, payload).subscribe({
        next: (created) => {
          this.quizzes = [created, ...this.quizzes];

          // retirer la formation utilisée du select
          this.myFormations = this.myFormations.filter(f => f.id !== fidNum);

          this.creating = false;
          this.hideOffcanvas();
        },
        error: (err) => { console.error(err); this.creating = false; alert('Création échouée.'); }
      });
    } else {
      // --- UPDATE ---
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
}
