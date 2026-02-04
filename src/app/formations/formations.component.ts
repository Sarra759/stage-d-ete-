// formations.component.ts
import { Component, OnInit } from '@angular/core';
import { Formation } from '../models/formation';
import { FormationService } from '../services/formation.service';
import { UserService } from '../services/user-service.service';
import { Department } from '../models/department';
import { Category } from '../models/Category';
import { Ligne } from '../models/Ligne';
import {ChatbotService} from "../services/chatbot.service";
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-formations',
  templateUrl: './formations.component.html',
  styleUrls: ['./formations.component.css']
})
export class FormationsComponent implements OnInit {
  formations: Formation[] = [];
  filteredFormations: Formation[] = [];
  myFormations: Formation[] = [];
  otherFormations: Formation[] = [];
  chatbotOpen = false;          // état ouverture
  chatbotMessages: { from: 'user' | 'ia', text: string }[] = [];
  chatbotFormations: any[] = []; // liste récupérée de /chatbot/start
  selectedFormationId: number | null = null;
  userInput: string = '';
  departments: Department[] = [];
  categories: Category[] = [];
  lines: Ligne[] = [];
  noPublishedFormation = false;

  selectedDepartmentId: number | null = null;
  selectedCategoryId: number | null = null;
  selectedLineId: number | null = null;
  currentUserId: number = Number(sessionStorage.getItem('userId') ?? '0');

  showCategory = false;
  showLigne = false;

  formateurs: string[] = [];
  selectedFormateur = '';
  isLoading = false;
  role = (sessionStorage.getItem('role') || 'Operateur').toUpperCase();

  constructor(
    private formationService: FormationService,
    private userService: UserService,
    private chatbotService: ChatbotService,
    private http: HttpClient

  ) {}

  ngOnInit(): void {
    const role = (sessionStorage.getItem('role') || 'Operateur').toUpperCase();
    const currentUserId = Number(sessionStorage.getItem('userId'));

    if (role === 'OPERATEUR') {
      // 👤 Appel spécifique : opérateur → filtrage par dept/cat/line
      this.formationService.getFormationsVisibleToByUser(role, currentUserId).subscribe({
        next: data => this.handleFormationsResponse(data, currentUserId),
        error: err => console.error('❌ Erreur chargement formations opérateur', err)
      });
    } else {
      // Cadre/Formateur/Admin → logique normale
      this.formationService.getFormationsVisibleTo(role).subscribe({
        next: data => this.handleFormationsResponse(data, currentUserId),
        error: err => console.error('❌ Erreur chargement formations', err)
      });
    }

    // Charge les départements
    this.userService.getDepartments().subscribe({
      next: d => this.departments = d,
      error: err => console.error('Erreur départements', err)
    });
  }


  onDepartmentChange(): void {
    this.categories = [];
    this.lines = [];
    this.selectedCategoryId = null;
    this.selectedLineId = null;

    this.showCategory = false;
    this.showLigne = false;

    if (!this.selectedDepartmentId) {
      this.filteredFormations = this.formations;
      return;
    }

    // charge les catégories du département
    this.userService.getCategoriesByDepartment(this.selectedDepartmentId).subscribe({
      next: cs => {
        this.categories = cs;
        this.showCategory = this.categories.length > 0;
        this.applySearch(); // filtrer déjà par dept
      },
      error: err => console.error('Erreur catégories', err)
    });
  }

  onCategoryChange(): void {
    this.lines = [];
    this.selectedLineId = null;
    this.showLigne = false;

    if (!this.selectedDepartmentId || !this.selectedCategoryId) {
      this.applySearch();
      return;
    }

    // charge les lignes de la catégorie
    this.userService.getLinesByCategory(this.selectedCategoryId).subscribe({
      next: ls => {
        this.lines = ls;
        this.showLigne = this.lines.length > 0;
        this.applySearch();
      },
      error: err => console.error('Erreur lignes', err)
    });
  }

  onLineChange(): void {
    this.applySearch();
  }
  private applySearch(): void {
    if (!this.selectedDepartmentId) {
      this.filteredFormations = this.formations;
      return;
    }

    this.isLoading = true;

    const currentUserId = Number(sessionStorage.getItem('userId'));

    this.formationService
      .searchFormations(
        this.selectedDepartmentId,
        this.selectedCategoryId ?? undefined,
        this.selectedLineId ?? undefined,
        this.role,
        currentUserId // 👈 envoie toujours l'userId ici
      )
      .subscribe({
        next: data => {
          const filtered = this.selectedFormateur
            ? data.filter(f => f.formateurName === this.selectedFormateur)
            : data;

          // ✅ Même logique que handleFormationsResponse
          this.myFormations = filtered.filter(
            f => f.createdById === currentUserId || f.formateurId === currentUserId
          );

          this.otherFormations = filtered.filter(
            f => f.createdById !== currentUserId && f.formateurId !== currentUserId
          );

          this.isLoading = false;
        },

        error: err => {
          console.error('Erreur recherche', err);
          this.filteredFormations = [];
          this.isLoading = false;
        }
      });
  }

  imgSrc(b64?: string | null): string {
    if (!b64) return 'assets/img/formation.jpg';
    const v = b64.trim();
    if (!v) return 'assets/img/formation.jpg';
    return v.startsWith('data:image') ? v : 'data:image/png;base64,' + v;
  }
  // Affichage lisible des lignes
  lineText(f: Formation): string {
    return f.lineNames?.join(', ') ?? '—';
  }


  openChatbot() {
    this.chatbotOpen = true;

    const role = sessionStorage.getItem('role') || 'Operateur';
    const userId = Number(sessionStorage.getItem('userId'));

    this.chatbotService.startChat(role, userId).subscribe({
      next: list => {
        if (!list || list.length === 0 || (list.length === 1 && list[0].id === 0)) {
          this.noPublishedFormation = true;
          this.chatbotMessages.push({
            from: 'ia',
            text: "⚠️ Aucune formation publiée disponible pour le moment."
          });
        } else {
          this.noPublishedFormation = false;
          this.chatbotFormations = list;
        }
      },
      error: err => console.error("Erreur chatbot start", err)
    });
  }




  selectFormation(formationId: number, title: string) {
    this.selectedFormationId = formationId;
    this.chatbotMessages.push({ from: 'user', text: `📘 ${title}` });

    this.chatbotService.selectFormation(formationId).subscribe({
      next: (res: any) => {
        // Ajouter le message principal
        this.chatbotMessages.push({ from: 'ia', text: res.message });

        // Ajouter les questions proposées comme boutons
        if (res.suggestedQuestions) {
          res.suggestedQuestions.forEach((q: string) => {
            this.chatbotMessages.push({ from: 'ia', text: `👉 ${q}` });
          });
        }
      },
      error: () => this.chatbotMessages.push({ from: 'ia', text: "❌ Erreur serveur" })
    });
  }
  sendMessageFromSuggestion(question: string) {
    this.chatbotMessages.push({ from: 'user', text: question });

    this.chatbotService.askQuestion(this.selectedFormationId!, question).subscribe({
      next: (res: any) => {
        this.chatbotMessages.push({ from: 'ia', text: res.reply });

        // ajouter la question suivante
        if (res.nextMessage) {
          this.chatbotMessages.push({ from: 'ia', text: res.nextMessage });
        }

        // ajouter les suggestions
        if (res.suggestedQuestions) {
          res.suggestedQuestions.forEach((q: string) => {
            this.chatbotMessages.push({ from: 'ia', text: `👉 ${q}` });
          });
        }
      },
      error: () => this.chatbotMessages.push({ from: 'ia', text: "❌ Erreur serveur" })
    });

  }

  isProcessing = false;

  sendMessage() {
    if (!this.userInput.trim() || !this.selectedFormationId || this.isProcessing) return;

    this.isProcessing = true;
    const msg = this.userInput;
    this.chatbotMessages.push({ from: 'user', text: msg });
    this.userInput = '';

    this.chatbotService.askQuestion(this.selectedFormationId!, msg).subscribe({
      next: (res: any) => {
        this.chatbotMessages.push({ from: 'ia', text: res.reply });

        if (res.nextMessage) {
          this.chatbotMessages.push({ from: 'ia', text: res.nextMessage });
        }
        if (res.suggestedQuestions) {
          res.suggestedQuestions.forEach((q: string) => {
            this.chatbotMessages.push({ from: 'ia', text: `👉 ${q}` });
          });
        }

        this.isProcessing = false;
      },
      error: () => {
        this.chatbotMessages.push({ from: 'ia', text: "❌ Erreur serveur" });
        this.isProcessing = false;
      }
    });
  }
  closeChatbot() {
    this.chatbotOpen = false;
    this.selectedFormationId = null; // si tu veux réinitialiser la sélection
    this.userInput = '';
    this.chatbotMessages = [];
  }


  viewFormation(formationId?: number) {
    if (!formationId) return;

    // ⚠️ Corriger le cast de userId
    const userId = Number(sessionStorage.getItem("userId"));

    if (!userId || isNaN(userId)) {
      console.error("❌ userId invalide dans la session !");
      return;
    }

    console.log("➡️ API call to mark view:", { formationId, userId });

    this.http.post(`http://localhost:8088/api/formations1/${formationId}/view/${userId}`, {})
      .subscribe({
        next: () => console.log("✅ Marked as viewed"),
        error: err => console.error("❌ Error marking view", err)
      });
  }

  private handleFormationsResponse(data: Formation[], currentUserId: number) {
    this.formations = data;
    this.filteredFormations = data;

    // ✅ Inclure les formations créées OU où je suis formateur
    this.myFormations = data.filter(
      f => f.createdById === currentUserId || f.formateurId === currentUserId
    );

    // ✅ Les autres
    this.otherFormations = data.filter(
      f => f.createdById !== currentUserId && f.formateurId !== currentUserId
    );

    // Extraire liste unique des formateurs
    this.formateurs = [...new Set(
      data.map(f => f.formateurName).filter(n => n && n !== '—')
    )] as string[];
  }


  resetFormation() {
    this.selectedFormationId = null;
    this.chatbotMessages.push({
      from: 'ia',
      text: "ℹ️ Sélectionne une autre formation pour continuer."
    });

    const role = sessionStorage.getItem('role') || 'Operateur';
    const userId = Number(sessionStorage.getItem('userId'));

    this.chatbotService.startChat(role, userId).subscribe({
      next: list => this.chatbotFormations = list,
      error: err => console.error("Erreur chatbot restart", err)
    });
  }


}
