import { Component, OnInit } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { HistoryService, ActionHistory } from '../services/history.service';

@Component({
  selector: 'app-history',
  templateUrl: './history.component.html',
  styleUrls: ['./history.component.css']
})
export class HistoryComponent implements OnInit {

  histories: ActionHistory[] = [];
  filteredHistories: ActionHistory[] = [];

  loading = false;
  error: string | null = null;

  // filtre sélectionné (ALL par défaut)
  selectedFilter: string = 'ALL';

  // stats affichées dans les cartes
  stats = {
    creations: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  };

  currentUserId: number = 0;

  constructor(private historyService: HistoryService) {}

  ngOnInit(): void {
    // 🔹 Récupérer l’ID du user connecté
    this.currentUserId = Number(sessionStorage.getItem("userId"));
    this.fetchHistories();
  }

  fetchHistories() {
    this.loading = true;
    this.error = null;

    // 🔹 Appel backend pour récupérer uniquement l’historique de l’utilisateur
    this.historyService.getByUser(this.currentUserId)
      .pipe(
        catchError(err => {
          console.error('Erreur lors du chargement de l’historique', err);
          this.error = 'Impossible de charger l’historique.';
          this.loading = false;
          return of([] as ActionHistory[]);
        })
      )
      .subscribe((data) => {
        this.histories = data;
        this.filteredHistories = data;
        this.computeStats();
        this.loading = false;
      });
  }

  applyFilter() {
    if (this.selectedFilter === 'ALL') {
      this.filteredHistories = this.histories;
    } else {
      this.filteredHistories = this.histories.filter(h =>
        h.actionType === this.selectedFilter ||
        (this.selectedFilter === 'APPROVE' && h.actionType === 'APPROVED_BY_ADMIN') ||
        (this.selectedFilter === 'REJECT' && h.actionType === 'REJECTED_BY_ADMIN')
      );
    }
  }

  computeStats() {
    this.stats = {
      creations: this.histories.filter(h => h.actionType === 'CREATE').length,
      pending: this.histories.filter(h => h.actionType === 'PENDING').length,
      approved: this.histories.filter(h =>
        h.actionType === 'APPROVE' || h.actionType === 'APPROVED_BY_ADMIN'
      ).length,
      rejected: this.histories.filter(h =>
        h.actionType === 'REJECT' || h.actionType === 'REJECTED_BY_ADMIN'
      ).length,
    };
  }

  getActionLabel(actionType: string): string {
    const labels: any = {
      'CREATE': 'Création',
      'PENDING': 'En attente',
      'APPROVE': 'Approuvé',
      'APPROVED_BY_ADMIN': 'Approuvé Admin',
      'REJECT': 'Rejeté',
      'REJECTED_BY_ADMIN': 'Rejeté Admin',
      'DELETE': 'Supprimé',
      'UPDATE': 'Modifié'
    };
    return labels[actionType] || actionType;
  }

  formatDescription(h: ActionHistory): string {
    return h.description || `${h.actionType} effectué sur ${h.targetType}`;
  }
}
