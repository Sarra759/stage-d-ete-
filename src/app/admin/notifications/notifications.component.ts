import { Component, OnInit } from '@angular/core';
import { NotificationsService, Notification } from '../../services/notifications.service';

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.css']
})
export class NotificationsComponent implements OnInit {

  notifications: Notification[] = [];
  currentUserId!: number; // ❌ plus d'ID en dur

  constructor(private notificationsService: NotificationsService) {}

  ngOnInit(): void {
    // 🔐 récupère l'id stocké au login
    const idFromStorage = sessionStorage.getItem('userId'); // ou localStorage
    if (!idFromStorage) {
      console.warn('Aucun userId en session — impossible de charger les notifications');
      return;
    }

    const parsed = Number(idFromStorage);
    if (!Number.isFinite(parsed)) {
      console.warn('userId invalide en session:', idFromStorage);
      return;
    }

    this.currentUserId = parsed;
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.notificationsService.getNotificationsForUser(this.currentUserId).subscribe({
      next: (data) => this.notifications = data,
      error: (err) => console.error('Erreur lors du chargement des notifications :', err)
    });
  }

  markAsRead(notificationId: number): void {
    this.notificationsService.markAsRead(notificationId).subscribe(() => this.loadNotifications());
  }

  markAllAsRead(): void {
    const unreadIds = this.notifications.filter(n => !n.read).map(n => n.id);
    unreadIds.forEach(id => this.markAsRead(id));
  }
}
