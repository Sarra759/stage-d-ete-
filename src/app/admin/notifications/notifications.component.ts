import { Component, ElementRef, OnInit, ViewChild, AfterViewInit } from '@angular/core'; // 👈 AfterViewInit
import { NotificationsService, Notification } from '../../services/notifications.service';
import {FormationPreviewDTO, FormationService} from '../../services/formation.service';
import { finalize } from 'rxjs/operators';
import { forkJoin, of, switchMap } from 'rxjs';                     // 👈 forkJoin/of/switchMap
import { Formation } from 'src/app/models/formation';
import { Offcanvas } from 'bootstrap';
import {UserService} from "../../services/user-service.service";
import Swal from "sweetalert2";

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.css']
})
export class NotificationsComponent implements OnInit, AfterViewInit { // 👈 AfterViewInit
  notifications: Notification[] = [];
  currentUserId!: number;
  isAdmin = false;
  busy = false;
  preview?: FormationPreviewDTO;
  selectedNotifId?: number;
  selectedFormation?: Formation;
  @ViewChild('ocEl') ocEl!: ElementRef<HTMLDivElement>;
  oc: Offcanvas | null = null;

  // Résolution d’affichage
  deptName = '';
  categoryName = '';
  lineNames: string[] = [];
  formateurName = '';

  viewingNotifId?: number;
  loadingPreview = false;
  previewError: string | null = null;

  constructor(
    private notificationsService: NotificationsService,
    private formationsService: FormationService,
    private service :UserService// 👈 contient aussi getDepartments/getCategoriesByDepartment/getLinesByCategory
  ) {}

  ngOnInit(): void {
    const idFromStorage = sessionStorage.getItem('userId');
    const roleFromStorage = sessionStorage.getItem('role');

    if (!idFromStorage || !Number.isFinite(Number(idFromStorage))) {
      console.warn('Aucun userId valide en session');
      return;
    }
    this.currentUserId = Number(idFromStorage);
    this.isAdmin = (roleFromStorage || '').toUpperCase() === 'ADMIN';
    this.loadNotifications();
  }

  ngAfterViewInit(): void {
    this.oc = this.ocEl ? new Offcanvas(this.ocEl.nativeElement, { scroll: true }) : null;
  }

  loadNotifications(): void {
    this.notificationsService.getNotificationsForUser(this.currentUserId).subscribe({
      next: (data) => {
        this.notifications = data.map(n => ({ ...n, status: n.status ?? 'OPEN' }));
      },
      error: (err) => console.error('Erreur lors du chargement des notifications :', err),
    });
  }

  private resolveNotifLocally(notifId: number, status: 'APPROVED' | 'REJECTED') {
    const n = this.notifications.find(x => x.id === notifId);
    if (!n) return;
    n.resolvedByName =
      sessionStorage.getItem('username') ||
      sessionStorage.getItem('name') ||
      'Vous';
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
    if ((n.status === 'APPROVED' || n.status === 'REJECTED') && n.resolvedByName) {
      const me =
        (sessionStorage.getItem('username') ||
          sessionStorage.getItem('name') ||
          '').trim();
      const isMe = me && n.resolvedByName.trim().toLowerCase() === me.toLowerCase();
      const verbe = n.status === 'APPROVED' ? 'accepté' : 'refusé';
      const cible = n.targetFormationTitle
        ? ` la formation "${n.targetFormationTitle}"`
        : ' cette formation';
      const sujet = isMe ? 'Vous avez' : `${n.resolvedByName} a`;
      return `${sujet} ${verbe}${cible}.`;
    }
    return n.message;
  }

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

// petit helper pour l’affichage des lignes
  lineLabel(l: any) {
    return l?.name ?? (l?.id != null ? `Line #${l.id}` : '—');
  }


  closePreview() { this.oc?.hide(); }

  approveFromPreview() {
    if (!this.selectedFormation) return;
    this.approve(this.selectedFormation.id!, this.viewingNotifId!);
    this.closePreview();
  }

  rejectFromPreview() {
    if (!this.selectedFormation) return;
    this.reject(this.selectedFormation.id!, this.viewingNotifId!);
    this.closePreview();
  }

  // Always return chips (strings) for the lines section
  get displayLineChips(): string[] {
    if (this.lineNames && this.lineNames.length) {
      // we already resolved names via the service
      return this.lineNames;
    }
    const ids = this.selectedFormation?.lineIds ?? [];
    // fallback: show as "Line #<id>"
    return ids.map(id => `Line #${id}`);
  }




  // ✅ Marquer toutes les notifications comme lues
  markAllAsRead(): void {
    const unread = this.notifications.filter(n => !n.read).map(n => n.id);
    if (!unread.length) return;

    unread.forEach(id => {
      this.notificationsService.markAsRead(id).subscribe(() => {
        const notif = this.notifications.find(n => n.id === id);
        if (notif) notif.read = true;
      });
    });
  }

  // ✅ Vérifie s’il reste des notifications non lues
  hasUnreadNotifications(): boolean {
    return this.notifications.some(n => !n.read);
  }

  // ✅ Pour la classe [class.selected]
  isSelected(notifId: number): boolean {
    return this.selectedNotifId === notifId;
  }

  // Quand tu ouvres un preview => on marque comme "sélectionné"
  openPreview(formationId: number, notifId?: number) {
    this.selectedNotifId = notifId;
    this.loadingPreview = true;
    this.previewError = null;
    this.selectedFormation = undefined;
    this.formateurName = '';
    this.deptName = '';
    this.categoryName = '';
    this.lineNames = [];

    this.formationsService.getFormationPreviewById(formationId).subscribe({
      next: (preview: FormationPreviewDTO) => {
        this.preview = preview;

        this.selectedFormation = {
          id: preview.id,
          title: preview.title,
          description: (preview as any).description ?? '',
          formateurName: preview.formateurName ?? '',
          departmentName: preview.departmentName ?? '',
          categoryName: preview.categoryName ?? '',
          lineNames: preview.lineNames ?? [],
          visibleTo: preview.visibleTo ?? []
        } as unknown as Formation;

        this.deptName = preview.departmentName ?? '';
        this.categoryName = preview.categoryName ?? '';
        this.lineNames = preview.lineNames ?? [];
        this.formateurName = preview.formateurName ?? '';

        this.loadingPreview = false;
        this.oc?.show();

        if (notifId) {
          this.markAsRead(notifId);
        }
      },
      error: (err: any) => {
        console.error('Erreur chargement preview', err);
        this.loadingPreview = false;
        this.previewError = err.status === 404
          ? "Cette formation n'existe plus ou a été supprimée."
          : "Impossible de charger la formation.";
        this.oc?.show();
      }
    });
  }


}
