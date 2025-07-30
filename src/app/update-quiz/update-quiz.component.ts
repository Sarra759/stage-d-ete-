import {Component, NgIterable, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from "@angular/router";
import {QuizService} from "../services/quiz.service";
import {SectionService} from "../services/section.service";
import Swal from "sweetalert2";

@Component({
  selector: 'app-update-quiz',
  templateUrl: './update-quiz.component.html',
  styleUrls: ['./update-quiz.component.css']
})
export class UpdateQuizComponent implements OnInit{
  constructor(private _route:ActivatedRoute, private _quiz:QuizService,  private sectionService: SectionService ,  private router: Router // ✅ AJOUTE CECI
              // 👈 ajoute ça
  ) {}
  selectedSectionId: number | null = null;
  quizLoaded = false; // ✅ nouvelle variable

  qId = 0;
  quiz: any;
  sections: any[] = [];
  formationId!: number;
  ngOnInit(): void {
    this.qId = +this._route.snapshot.params['qid'];
    const formationIdParam = this._route.snapshot.queryParamMap.get('formationId');

    if (!formationIdParam) {
      console.error("❌ formationId manquant dans les query params !");
      return;
    }

    this.formationId = +formationIdParam;

    this._quiz.getQuiz(this.qId).subscribe({
      next: (data) => {
        this.quiz = data;
        this.selectedSectionId = this.quiz.section?.id || null;
        this.quizLoaded = true; // ✅ les données sont prêtes

        console.log("🎯 Quiz chargé :", this.quiz);

        // ✅ Charger les sections seulement si formationId est bien défini
        this.sectionService.getSectionsByFormation(this.formationId).subscribe({
          next: (sections) => {
            this.sections = sections;
            console.log("📚 Sections :", this.sections);
          },
          error: (err) => console.error("❌ Erreur chargement sections", err)
        });
      },
      error: (err) => console.error("Erreur récupération quiz", err)
    });
  }
  updateQuiz(): void {
    if (!this.quiz) {
      console.warn("❌ Quiz not loaded.");
      return;
    }

    // Make sure the selected section is set
    this.quiz.section = {
      id: this.selectedSectionId,
      title: ''
    };

    this._quiz.updateQuiz(this.quiz).subscribe({
      next: (updated) => {
        console.log("✅ Quiz updated:", updated);

        // ✅ Show success SweetAlert
        Swal.fire({
          icon: 'success',
          title: 'Quiz updated!',
          text: 'Your changes have been saved.',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'OK'
        }).then(() => {
          // ✅ Redirect after confirmation
          this.router.navigate(['/formation', this.formationId]);
        });
      },
      error: (err) => {
        console.error("❌ Quiz update error", err);

        // ❌ Show error SweetAlert
        Swal.fire({
          icon: 'error',
          title: 'Update failed!',
          text: 'An error occurred while updating the quiz.',
          confirmButtonColor: '#d33'
        });
      }
    });
  }


}

