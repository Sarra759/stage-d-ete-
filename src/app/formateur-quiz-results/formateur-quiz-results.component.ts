import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { QuizResultService } from '../services/quiz-result.service';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { ViewChild } from '@angular/core';

@Component({
  selector: 'app-formateur-quiz-results',
  templateUrl: './formateur-quiz-results.component.html',
  styleUrls: ['./formateur-quiz-results.component.css']
})
export class FormateurQuizResultsComponent implements OnInit {
  results: any[] = [];
  quizId!: number;
  formateurId!: number;
  displayedColumns: string[] = ['user', 'role', 'quiz', 'section', 'formation', 'score', 'date'];
  allResults: any[] = []; // Tous les résultats
  selectedRole: string = ''; // Rôle sélectionné
  showRoleFilter = false;

  constructor(
    private quizResultService: QuizResultService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.quizId = +this.route.snapshot.paramMap.get('quizId')!;
    this.formateurId = +sessionStorage.getItem('userId')!;

    if (this.formateurId && this.quizId) {
      this.quizResultService.getResultsByFormateurAndQuiz(this.formateurId, this.quizId).subscribe(
        (data) => {
          this.allResults = data;
          this.results = [...data];
          console.log('Résultats récupérés :', data);
        },
        (error) => {
          console.error('Erreur lors du chargement des résultats :', error);
        }
      );
    }
  }
  exportToExcel(): void {
    const excelData = this.results.map(r => ({
      Utilisateur: r.user.name,
      Email: r.user.email || '–',
      Rôle: r.user.role,
      Quiz: r.quiz.title,
      Section: r.quiz.section?.title || '–',
      Formation: r.quiz.section?.formation?.title || '–',
      Score: `${r.score} / ${r.quiz.maxMarks}`,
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

  applyRoleFilter(): void {
    if (this.selectedRole) {
      this.results = this.allResults.filter(r => r.user.role === this.selectedRole);
    } else {
      this.results = [...this.allResults];
    }
  }


}
