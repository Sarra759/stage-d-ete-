import { Component, OnInit } from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import { Question, QuestionService } from '../services/questions.service';
import Swal from 'sweetalert2';
 // ✅ le bon nom de package
@Component({
  selector: 'app-add-question',
  templateUrl: './add-question.component.html',
  styleUrls: ['./add-question.component.css']
})
export class AddQuestionComponent implements OnInit {
  qid: number = 0; // Initialize with a default value
  qTitle: string = ''; // Initialize with an empty string
  public Editor: any;
  formationId: number = 0;
// ✅ Corrigé ici
  // ✅ Ajoute cette partie ici
  public editorConfig = {
    simpleUpload: {
      uploadUrl: 'http://localhost:8088/question/upload-image', // ou l’URL de ton backend
      // headers: { Authorization: 'Bearer xyz' } // si tu as un token à envoyer
    }
  };
  question: Question = {
    content: '',
    option1: '',
    option2: '',
    option3: '',
    option4: '',
    answer: '',
    answers: [],
    allowMultiple: false,
    type: 'multiple', // ✅ Ajout ici avec valeur par défaut
    quiz: {
      qid: 0, // Default value
      title: '',
      description: '',
      maxMarks: '',
      numberOfQuestions: '',
      active: false
    },
    questId: 0
  };

  constructor(private _route: ActivatedRoute, private _question: QuestionService,private router: Router // Inject Router
  ) {}

  ngOnInit(): void {
    this.Editor = (window as any).ClassicEditor; // ✅ Chargé depuis angular.json script

    if (window && (window as any).ClassicEditor) {
      this.Editor = (window as any).ClassicEditor;
    } else {
      console.error('ClassicEditor is not defined in window. Make sure ckeditor.js is loaded via angular.json scripts.');
    }
    this.formationId = +this._route.snapshot.queryParams['formationId'] || 0; // 👈 AJOUTE CECI

    this.qid = +this._route.snapshot.params['qid'] || 0; // Safe assignment with fallback
    this.qTitle = this._route.snapshot.params['title'] || ''; // Safe assignment with fallback
    this.question.quiz.qid = this.qid;
    this.question.pairs = [];// Ensure quiz.qid is set correctly
  }
  formSubmit(): void {
    const plainContent = this.stripHtml(this.question.content || '');

    if (!plainContent.trim()) {
      Swal.fire('Erreur', 'Le contenu de la question est requis', 'warning');
      return;
    }

    // Valider selon le type de question
    if (this.question.type === 'multiple') {
      if (!this.question.option1?.trim()) {
        Swal.fire('Erreur', "L'option 1 est requise", 'warning');
        return;
      }

      if (!this.question.option2?.trim()) {
        Swal.fire('Erreur', "L'option 2 est requise", 'warning');
        return;
      }

      // 🔹 Cas single réponse
      if (!this.question.allowMultiple && !this.question.answer?.trim()) {
        Swal.fire('Erreur', 'La réponse est requise', 'warning');
        return;
      }

      // 🔹 Cas multi réponses
      if (this.question.allowMultiple && (!this.question.answers || this.question.answers.length === 0)) {
        Swal.fire('Erreur', 'Au moins une réponse correcte est requise', 'warning');
        return;
      }
    }
    if (this.question.type === 'matching') {
      if (!this.question.pairs || this.question.pairs.length === 0) {
        Swal.fire('Erreur', 'Ajoutez au moins une paire', 'warning');
        return;
      }
      const invalid = this.question.pairs.some(p => !p.leftValue.trim() || !p.rightValue.trim());
      if (invalid) {
        Swal.fire('Erreur', 'Toutes les paires doivent être remplies', 'warning');
        return;
      }
    }
    if (this.question.type === 'truefalse') {
      if (this.question.answer !== 'true' && this.question.answer !== 'false') {
        Swal.fire('Erreur', 'Veuillez choisir entre Vrai ou Faux', 'warning');
        return;
      }

      // Remplir option1 et option2 automatiquement
      this.question.option1 = 'true';
      this.question.option2 = 'false';
      this.question.option3 = '';
      this.question.option4 = '';
    }

    if (!this.question.quiz?.qid || this.question.quiz.qid === 0) {
      Swal.fire('Erreur', 'Le Quiz ID est manquant ou invalide', 'error');
      return;
    }

    const questionToSend: any = {
      content: this.question.content,
      type: this.question.type,
      option1: this.question.option1,
      option2: this.question.option2,
      option3: this.question.option3 || '',
      option4: this.question.option4 || '',
      allowMultiple: this.question.allowMultiple,
      quiz: { qId: this.question.quiz.qid }
    };

// si une seule réponse
    if (!this.question.allowMultiple) {
      questionToSend.answer = this.question.answer;
    } else {
      questionToSend.answers = this.question.answers;
    }
    if (this.question.type === 'matching') {
      questionToSend.pairs = this.question.pairs;
    }
    this._question.addQuestion(questionToSend).subscribe({
      next: (data) => {
        Swal.fire('Succès', 'Question ajoutée avec succès', 'success');
        this.router.navigate(['/view-questions', this.qid, this.qTitle], {
          queryParams: { formationId: this.formationId }
        });
        this.resetForm();
      },
      error: (error) => {
        console.error(error);
        Swal.fire('Erreur', 'Erreur lors de l\'ajout de la question', 'error');
      }
    });
  }

  addPair() {
    this.question.pairs = this.question.pairs || [];
    this.question.pairs.push({ leftValue: '', rightValue: '' });
  }

// ❌ Supprimer une paire
  removePair(index: number) {
    this.question.pairs?.splice(index, 1);
  }
  resetForm() {
    this.question = {
      content: '',
      option1: '',
      option2: '',
      option3: '',
      option4: '',
      answer: '',
      answers: [],
      allowMultiple: false,
      quiz: {
        qid: this.qid,  // Preserve quiz ID
        title: '',
        description: '',
        maxMarks: '',
        numberOfQuestions: '',
        active: false
      },
      questId: 0
    };
  }
  stripHtml(html: string): string {
    const div = document.createElement('div');
    div.innerHTML = html;
    return div.textContent || div.innerText || '';
  }


  // 👉 en haut de ta classe
  allowMultipleAnswers = true;         // on active le mode multi par défaut si tu veux
  multiAnswerValues: string[] = [];    // stocke les bonnes réponses cochées

  onOptionChange() {
    const opts = [this.question.option1, this.question.option2, this.question.option3, this.question.option4]
      .map(o => (o || '').trim())
      .filter(Boolean);

    // si tu avais une réponse mono choisie mais l'option est effacée, on nettoie
    if (this.question.answer && !opts.includes(this.question.answer)) {
      this.question.answer = '';
    }
    // en multi: on supprime des cochés les options effacées
    this.multiAnswerValues = this.multiAnswerValues.filter(v => opts.includes(v));
  }

  toggleMode() {
    if (this.allowMultipleAnswers) {
      // on va passer en mono
      this.question.answer = this.multiAnswerValues[0] || '';
      this.multiAnswerValues = [];
    } else {
      // on va passer en multi
      if (this.question.answer) this.multiAnswerValues = [this.question.answer];
      this.question.answer = '';
    }
    this.allowMultipleAnswers = !this.allowMultipleAnswers;
  }

}
