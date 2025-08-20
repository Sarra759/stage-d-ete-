import { Component, OnInit } from '@angular/core';
import { QuizResultAdminDTO, QuizResultService } from '../../services/quiz-result.service';
import { QuizService, Quiz } from '../../services/quiz.service';
import { forkJoin } from 'rxjs';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import Swal from "sweetalert2";
@Component({
  selector: 'app-quiz',
  templateUrl: './quiz.component.html',
  styleUrls: ['./quiz.component.css']
})
export class QuizComponent implements OnInit {
  results: QuizResultAdminDTO[] = [];
  loading = false;
  selectedRange = 'Last 30 Days';

  // ▼ filtre rôle
  selectedRole: string = 'ALL';
  roles: string[] = [];

  // on veut toujours proposer ces rôles même s’ils ne sont pas présents dans les données
  private readonly PRESET_ROLES = [ 'Cadre', 'Operateur'];

  // cache: quizId -> maxMarks
  maxMarksByQuizId: Record<number, number> = {};

  constructor(
    private quizResultService: QuizResultService,
    private quizService: QuizService
  ) {}

  ngOnInit(): void {
    this.applyRange('Last 30 Days', 30);
  }

  // ▼ normalisation (insensible à la casse/accents)
  private norm(x: string | null | undefined): string {
    return (x || '')
      .normalize('NFD').replace(/\p{Diacritic}/gu, '')
      .trim().toLowerCase();
  }

  // ▼ résultats filtrés par rôle
  get filteredResults(): QuizResultAdminDTO[] {
    if (this.selectedRole === 'ALL') return this.results;
    const wanted = this.norm(this.selectedRole);
    return this.results.filter(r => this.norm(r.userRole) === wanted);
  }

  applyRange(label: string, days?: number) {
    this.selectedRange = label;

    const filters: any = {};
    if (days) {
      const from = new Date();
      from.setDate(from.getDate() - days);
      filters.fromDate = from.toISOString();
    }

    this.loading = true;
    this.quizResultService.getAdminResults(filters).subscribe({
      next: data => {
        this.results = data;
        this.loading = false;

        // ► construire la liste des rôles : PRESET + rôles vus dans les données
        const fromData = Array.from(new Set(
          (data ?? []).map(r => r.userRole).filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        ));
        this.roles = Array.from(new Set([...this.PRESET_ROLES, ...fromData]))
          .sort((a, b) => a.localeCompare(b));

        this.selectedRole = 'ALL';

        this.loadMaxMarksForResults(data);
      },
      error: err => { console.error('Erreur chargement résultats admin', err); this.loading = false; }
    });
  }

  private loadMaxMarksForResults(rows: QuizResultAdminDTO[]) {
    const ids = Array.from(
      new Set(rows.map(r => r.quizId).filter((v): v is number => typeof v === 'number'))
    ).filter(id => this.maxMarksByQuizId[id] === undefined);

    if (ids.length === 0) return;

    forkJoin(ids.map(id => this.quizService.getQuiz(id))).subscribe({
      next: (quizzes: Quiz[]) => {
        quizzes.forEach((q: any) => {
          const id: number = q.qId ?? q.qid ?? q.id;
          const mm = Number(q.maxMarks);
          if (id != null) this.maxMarksByQuizId[id] = isNaN(mm) ? 100 : mm;
        });
        this.results = [...this.results];
      },
      error: err => console.error('Erreur chargement maxMarks', err)
    });
  }

  toMarks(r: QuizResultAdminDTO): string {
    // ⚠️ maxMarks est String -> on parse en nombre
    const total =
      r.quizId != null && this.maxMarksByQuizId[r.quizId] !== undefined
        ? Number(this.maxMarksByQuizId[r.quizId])
        : (Number(r.quizMaxMarks) || 100);

    // r.score est déjà une note en points -> pas besoin de diviser par 100
    const points = Math.round(Number(r.score));

    return `${points}/${total}`;
  }


  roleBadge(role?: string | null) {
    switch (this.norm(role)) {
      case 'admin': return 'bg-primary';
      case 'cadre': return 'bg-info';
      case 'operateur': return 'bg-secondary';
      default: return 'bg-light text-dark';
    }
  }



  exportToExcel(): void {
    // On exporte ce qui est visible après filtre
    const rows = this.filteredResults.map(r => ({
      User: r.userName ?? '—',
      Email: r.userEmail ?? '—',
      Role: r.userRole ?? '—',
      Course: r.formationTitle ?? '—',
      Quiz: r.quizTitle ?? '—',
      'Score (points)': this.toMarks(r),                 // ex: "50/100"
      'Score (%)': `${Number(r.score).toFixed(0)}%`,     // ex: "50%"
      'Correct Answers': `${r.correctAnswers}/${r.attempted}`,
      'Completion Date': new Date(r.completedAt).toLocaleString()
    }));

    // Ordre explicite des colonnes
    const header = [
      'User', 'Email', 'Role', 'Course', 'Section', 'Quiz',
      'Score (points)', 'Score (%)', 'Correct Answers', 'Completion Date'
    ];

    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(rows, { header });

    // (Optionnel) auto-largeur très simple
    const colWidths = header.map((h, i) => {
      const maxLen = Math.max(
        h.length,
        ...rows.map(r => String((r as any)[h]).length)
      );
      return { wch: Math.min(Math.max(maxLen + 2, 12), 50) };
    });
    (ws as any)['!cols'] = colWidths;

    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Results');

    const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });

    const now = new Date();
    const stamp = `${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}-${String(now.getHours()).padStart(2,'0')}${String(now.getMinutes()).padStart(2,'0')}`;
    const range = this.selectedRange.replace(/\s+/g, '_');
    saveAs(blob, `quiz_results_${range}_${stamp}.xlsx`);
  }
// admin-quiz-results.component.ts
  downloadCert(resultId: number) {
    this.quizResultService.downloadCertificate(resultId).subscribe({
      next: (blob) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `certificate-${resultId}.pdf`;
        a.click();
        URL.revokeObjectURL(a.href);
      },
      error: (err) => {
        if (err.status === 403) {
          alert("L'utilisateur n'est pas éligible au certificat.");
        } else {
          console.error('Erreur téléchargement certificat', err);
        }
      }
    });
  }
  generateCert(r: QuizResultAdminDTO) {
    this.quizResultService.generateCertificate(r.resultId).subscribe({
      next: (blob) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `certificate-${r.resultId}.pdf`;
        a.click();
        URL.revokeObjectURL(a.href);

        r.certificateGenerated = true;

        // ✅ Succès avec SweetAlert2
        Swal.fire({
          icon: 'success',
          title: 'Certificat généré 🎓',
          text: `Le certificat de ${r.userName} a été généré et envoyé avec succès à l'opérateur.`,
          confirmButtonText: 'OK'
        });
      },
      error: (err) => {
        if (err.status === 403) {
          Swal.fire({
            icon: 'warning',
            title: 'Non éligible ⚠️',
            text: `${r.userName} n’a pas atteint le score requis pour obtenir un certificat.`
          });
        } else if (err.status === 409) {
          Swal.fire({
            icon: 'info',
            title: 'Déjà généré',
            text: `Le certificat de ${r.userName} existe déjà.`,
            confirmButtonText: 'OK'
          });
          r.certificateGenerated = true;
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Erreur ❌',
            text: 'Une erreur est survenue lors de la génération du certificat.'
          });
          console.error("Erreur génération certificat", err);
        }
      }
    });
  }




}
