import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { QuizResultService } from '../services/quiz-result.service';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-formateur-quiz-results',
  templateUrl: './formateur-quiz-results.component.html',
  styleUrls: ['./formateur-quiz-results.component.css']
})
export class FormateurQuizResultsComponent implements OnInit {
  results: any[] = [];
  quizId!: number;
  formateurId!: number;
  displayedColumns: string[] = [
    'user',
    'role',
    'quiz',
    'section',
    'formation',
    'score',
    'date',
    'actions'
  ];
  allResults: any[] = []; // Tous les résultats récupérés
  selectedRole: string = ''; // Rôle sélectionné
  showRoleFilter = false;

  constructor(
    private quizResultService: QuizResultService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const quizId = this.route.snapshot.paramMap.get('quizId');
    const resultId = this.route.snapshot.paramMap.get('resultId');
    this.formateurId = +sessionStorage.getItem('userId')!;

    if (resultId) {
      // 🔹 Cas d’un seul résultat (depuis notification)
      this.quizResultService.getResultById(+resultId).subscribe(
        (data) => {
          this.allResults = [data];
          this.results = [data];
          console.log('Résultat unique récupéré :', data);
        },
        (error) => console.error('Erreur lors du chargement du résultat :', error)
      );
    } else if (quizId && this.formateurId) {
      // 🔹 Cas classique : liste de résultats d’un quiz
      this.quizId = +quizId;
      this.quizResultService.getResultsByFormateurAndQuiz(this.formateurId, this.quizId).subscribe(
        (data) => {
          this.allResults = data;
          this.results = [...data];
          console.log('Résultats quiz récupérés :', data);
        },
        (error) => console.error('Erreur lors du chargement des résultats :', error)
      );
    }
  }

  // ✅ Export Excel avec DTO plat
  exportToExcel(): void {
    const excelData = this.results.map(r => ({
      Utilisateur: r.userName,
      Email: r.userEmail || '–',
      Rôle: r.userRole,
      Quiz: r.quizTitle,
      Section: r.sectionTitle || '–',
      Formation: r.formationTitle || '–',
      Score: `${r.score} / ${r.quizMaxMarks}`,
      Date: new Date(r.completedAt).toLocaleString()
    }));

    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(excelData);
    const workbook: XLSX.WorkBook = {
      Sheets: { 'Résultats': worksheet },
      SheetNames: ['Résultats']
    };

    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob: Blob = new Blob([excelBuffer], { type: 'application/octet-stream' });

    saveAs(blob, `resultats_quiz_${this.quizId}.xlsx`);
  }

  // ✅ Filtre par rôle avec DTO plat
  applyRoleFilter(): void {
    if (this.selectedRole) {
      this.results = this.allResults.filter(r => r.userRole === this.selectedRole);
    } else {
      this.results = [...this.allResults];
    }
  }
}
