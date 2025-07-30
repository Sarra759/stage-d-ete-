import {Component, OnInit} from '@angular/core';
import {SectionService} from "../services/section.service";
import {ActivatedRoute, Router} from "@angular/router";
import {Quiz, QuizService} from "../services/quiz.service";
import Swal from "sweetalert2";

@Component({
  selector: 'app-add-quiz',
  templateUrl: './add-quiz.component.html',
  styleUrls: ['./add-quiz.component.css']
})
export class AddQuizComponent implements OnInit {
  sections: any[] = [];
  formationId!: number;

  constructor(
    private sectionService: SectionService,
    private quizService: QuizService,
    private router: Router,// ✅ injecte ici

    private route: ActivatedRoute
  ) {
  }
quizData ={
    title:'',
  description:'',
  maxMarks:'',
  numberOfQuestions:'',
  active:true,
  sectionId: null  // 👈 ajoute ceci
}
  ngOnInit(): void {
    this.formationId = +this.route.snapshot.paramMap.get('id')!;

    this.sectionService.getSectionsByFormation(this.formationId).subscribe(
      (data) => {
        console.log('Sections reçues:', data);  // 👈 Vérifie ici que "quiz" existe

        this.sections = data.filter(section => !section.quiz);
      },
      (error) => {
        console.error('Erreur lors de la récupération des sections', error);
      }
    );
  }

  submitQuiz() {
    if (!this.quizData.title || !this.quizData.description || !this.quizData.maxMarks ||
      !this.quizData.numberOfQuestions || !this.quizData.sectionId) {

      Swal.fire({
        icon: 'warning',
        title: 'Champs manquants',
        text: 'Veuillez remplir tous les champs requis et sélectionner une section.',
        confirmButtonColor: '#f44336'
      });
      return;
    }

    const quizPayload: Quiz = {
      title: this.quizData.title,
      description: this.quizData.description,
      maxMarks: this.quizData.maxMarks,
      numberOfQuestions: this.quizData.numberOfQuestions,
      active: this.quizData.active,
      section: {
        id: this.quizData.sectionId!
      }
    };


    this.quizService.addQuiz(quizPayload).subscribe(
      (response) => {
        Swal.fire({
          icon: 'success',
          title: 'Succès',
          text: 'Le quiz a été ajouté avec succès !',
          confirmButtonColor: '#3f51b5'
        }).then(() => {
          // Rediriger vers FormationDetails avec onglet Quiz activé
          this.router.navigate(['/formation', this.formationId], {
            queryParams: { tab: 'quiz' }
          });
        });
      },
      (error) => {
        console.error('Erreur lors de l\'ajout du quiz:', error);
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Impossible d\'ajouter le quiz.',
          confirmButtonColor: '#f44336'
        });
      }
    );

  }

  goBack(): void {
    this.router.navigate(['/formation', this.formationId]);
  }
  goToAddQuiz(): void {
    this.router.navigate(['/quizzes', this.formationId]);
  }

}
