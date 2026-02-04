import { Component } from '@angular/core';
import {Notification, NotificationsService} from "../services/notifications.service";
import {FormationService} from "../services/formation.service";
import {finalize} from "rxjs/operators";
import Swal from "sweetalert2";

@Component({
  selector: 'app-notification1',
  templateUrl: './notification1.component.html',
  styleUrls: ['./notification1.component.css']
})
export class Notification1Component {

  notifications: Notification[] = [];
  currentUserId!: number;
  isAdmin = false;  // 👈 needed for buttons
  busy = false;     // 👈 avoid double clicks

  constructor(
    private notificationsService: NotificationsService,
    private formationsService: FormationService
  ) {}

  ngOnInit(): void {
    const idFromStorage = sessionStorage.getItem('userId');
    const roleFromStorage = sessionStorage.getItem('role'); // set this at login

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
    this.isAdmin = (roleFromStorage || '').toUpperCase() === 'ADMIN';
    this.loadNotifications();
  }
  loadNotifications(): void {
    this.notificationsService.getNotificationsForUser(this.currentUserId).subscribe({
      next: (data) => {
        this.notifications = data.map(n => ({ ...n, status: n.status ?? 'OPEN' }));
      },
      error: (err) => console.error('Erreur lors du chargement des notifications :', err),
    });
  }

  /** Met à jour le texte et l’état */
  private resolveNotifLocally(notifId: number, status: 'APPROVED'|'REJECTED') {
    const n = this.notifications.find(x => x.id === notifId);
    if (!n) return;
    const je = sessionStorage.getItem('name') || 'Vous';
    const verbe = status === 'APPROVED' ? 'accepté' : 'refusé';
    n.message = `${je} avez ${verbe} cette formation.`;  // 👈 le texte change dans la carte
    (n as any).status = status;
    n.read = true;
  }

  markAsRead(id: number) {
    this.notificationsService.markAsRead(id).subscribe(() => {
      const n = this.notifications.find(x => x.id === id);
      if (n) n.read = true;
    });
  }

  approve(formationId: number, notifId?: number): void {
    if (this.busy) return;
    this.busy = true;

    this.formationsService
      .approve(formationId, { notifId, actorId: this.currentUserId })
      .pipe(finalize(() => (this.busy = false)))
      .subscribe({
        next: () => {
          if (notifId) {
            this.resolveNotifLocally(notifId, 'APPROVED');
            this.notificationsService.markAsRead(notifId).subscribe();
          } else {
            this.loadNotifications();
          }
        },
        error: (err) => {
          console.error('approve error', err);
          if (err.status === 404)      alert("Cette formation n’est plus disponible (supprimée).");
          else if (err.status === 409) alert("Cette formation est déjà publiée.");
          else if (err.status === 0)   alert("Impossible d’atteindre le serveur.");
          else                         alert("Erreur lors de l’approbation.");
        }
      });
  }

  reject(formationId: number, notifId?: number): void {
    if (this.busy) return;
    const reason = prompt('Motif (optionnel) :') || undefined;
    this.busy = true;

    this.formationsService
      .reject(formationId, { reason, notifId, actorId: this.currentUserId })
      .pipe(finalize(() => (this.busy = false)))
      .subscribe({
        next: () => {
          if (notifId) {
            this.resolveNotifLocally(notifId, 'REJECTED');
            this.notificationsService.markAsRead(notifId).subscribe();
          } else {
            this.loadNotifications();
          }
        },
        error: (err) => {
          console.error('reject error', err);
          if (err.status === 404)      alert("Cette formation n’est plus disponible (déjà supprimée).");
          else if (err.status === 409) alert("Cette formation est déjà publiée — refus impossible.");
          else if (err.status === 0)   alert("Impossible d’atteindre le serveur.");
          else                         alert("Erreur lors du refus.");
        }
      });
  }
  displayMessage(n: Notification): string {
    // Pour les notifs déjà résolues, personnaliser “Vous …”
    if ((n.status === 'APPROVED' || n.status === 'REJECTED') && n.resolvedByName) {
      const me = (sessionStorage.getItem('name') || '').trim();
      const isMe = me && n.resolvedByName.trim().toLowerCase() === me.toLowerCase();
      const verbe = n.status === 'APPROVED' ? 'accepté' : 'refusé';
      const cible = n.targetFormationTitle
        ? ` la formation "${n.targetFormationTitle}"`
        : ' cette formation';
      const sujet = isMe ? 'Vous avez' : `${n.resolvedByName} a`;
      return `${sujet} ${verbe}${cible}.`;
    }
    // Sinon, montrer le message tel que renvoyé par le back
    return n.message;
  }

  /** Change le texte/état de la carte localement */
  deleteNotif(id: number): void {
    Swal.fire({
      title: 'Delete this notification?',
      text: 'This action cannot be undone.',
      imageUrl: 'assets/img/recycle-bin.png', // 🔔 tu peux changer l’icône
      imageWidth: 70,
      imageHeight: 70,
      imageAlt: 'Notification icon',
      showCancelButton: true,
      background: '#f9f9f9',
      confirmButtonColor: '#e63946',
      cancelButtonColor: '#6c757d',
      confirmButtonText: '<i class="fas fa-trash-alt"></i> Delete',
      cancelButtonText: 'Cancel',
      buttonsStyling: true,
      reverseButtons: true,
      customClass: {
        popup: 'animate__animated animate__fadeInDown',
        image: 'animate__animated animate__tada animate__slow'
      }
    }).then((result) => {
      if (result.isConfirmed) {
        this.notificationsService.deleteNotification(id, this.currentUserId).subscribe({
          next: () => {
            // ✅ Supprimer la notif du tableau
            this.notifications = this.notifications.filter(n => n.id !== id);

            // ✅ Toast de succès
            Swal.mixin({
              toast: true,
              position: 'top-end',
              showConfirmButton: false,
              timer: 2000,
              timerProgressBar: true
            }).fire({
              icon: 'success',
              title: 'Deleted!',
              text: 'The notification has been successfully removed.'
            });
          },
          error: (err) => {
            console.error('Error while deleting notification', err);
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'Something went wrong while deleting this notification.',
              background: '#f9f9f9',
              customClass: { popup: 'animate__animated animate__shakeX' }
            });
          }
        });
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        console.log("❌ Suppression annulée par l'utilisateur.");

        Swal.mixin({
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 2000,
          timerProgressBar: true
        }).fire({
          icon: 'info',
          title: 'Cancelled',
          text: 'The notification was not deleted.'
        });
      }
    });
  }

  deleteAllRead(): void {
    if (this.busy) return;
    if (!confirm('Supprimer toutes les notifications lues ?')) return;
    this.busy = true;

    this.notificationsService
      .deleteAllRead(this.currentUserId)
      .pipe(finalize(() => (this.busy = false)))
      .subscribe({
        next: () => {
          this.notifications = this.notifications.filter(n => !n.read);
        },
        error: () => alert('Suppression impossible.')
      });
  }


}
