import { Component, OnInit } from '@angular/core';
import { NotificationsService, Notification } from '../../services/notifications.service';

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.css']
})
export class NotificationsComponent implements OnInit {

  notifications: Notification[] = [];
  currentUserId = 1; // 🔁 Remplace par l’ID réel de l’utilisateur connecté

  constructor(private notificationsService: NotificationsService) {}

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.notificationsService.getNotificationsForUser(this.currentUserId).subscribe({
      next: (data) => {
        this.notifications = data;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des notifications :', err);
      }
    });
  }

  markAsRead(notificationId: number): void {
    this.notificationsService.markAsRead(notificationId).subscribe(() => {
      this.loadNotifications(); // recharger la liste
    });
  }



  markAllAsRead(): void {
    const unreadIds = this.notifications.filter(n => !n.read).map(n => n.id);
    unreadIds.forEach(id => this.markAsRead(id));
  }

}
