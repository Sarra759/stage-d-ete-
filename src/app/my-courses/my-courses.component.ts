import { Component, OnInit } from '@angular/core';
import { FormationLight, FormationService } from 'src/app/services/formation.service';
import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-my-courses',
  templateUrl: './my-courses.component.html',
  styleUrls: ['./my-courses.component.css']
})
export class MyCoursesComponent implements OnInit {
  connectedUserName = '';
  myFormations: FormationLight[] = [];
  deletingIds = new Set<number>();
  private readonly placeholder = 'assets/img/formation.jpg';

  constructor(
    private formationService: FormationService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    const userId = Number(sessionStorage.getItem('userId'));
    this.connectedUserName = sessionStorage.getItem('name') || '';

    this.formationService.getLightFormationsByUser(userId).subscribe({
      next: data => this.myFormations = (data || []).map(f => ({
        ...f, imageBase64: this.toImgSrc(f.imageBase64)
      })),
      error: err => this.toastr.error(err?.error || err?.message || 'Failed to load.')
    });
  }

  private toImgSrc(b64?: string | null): string {
    const s = (b64 ?? '').trim();
    if (!s) return this.placeholder;
    return s.startsWith('data:image') ? s : `data:image/png;base64,${s}`;
  }

  imgFallback(e: Event) {
    (e.target as HTMLImageElement).src = this.placeholder;
  }

  // 👉 SweetAlert de confirmation avant suppression
  async confirmDelete(formation: FormationLight) {
    const result = await Swal.fire({
      title: 'Delete training',
      html: `Do you really want to delete <b>${formation.title}</b>?<br><small>This action cannot be undone.</small>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
      focusCancel: true,
      buttonsStyling: false,
      customClass: {
        confirmButton: 'swal2-confirm btn btn-danger',
        cancelButton: 'swal2-cancel btn btn-light'
      }
    });

    if (!result.isConfirmed) return;
    await this.deleteWithLoader(formation);
  }

  // 👉 Suppression avec loader
  private async deleteWithLoader(formation: FormationLight) {
    this.deletingIds.add(formation.id);

    Swal.fire({
      title: 'Deleting…',
      allowOutsideClick: false,
      showConfirmButton: false,
      didOpen: () => Swal.showLoading()
    });

    try {
      await firstValueFrom(this.formationService.deleteFormation(formation.id));

      // ✅ Mise à jour de la liste après suppression
      this.myFormations = this.myFormations.filter(f => f.id !== formation.id);

      Swal.close();
      this.toastr.success('Training deleted successfully.', 'Deleted');
    } catch (err: any) {
      Swal.close();

      const msg =
        err?.error?.message ||
        (typeof err?.error === 'string' ? err.error : null) ||
        err?.message ||
        'Delete failed.';

      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: msg
      });
    } finally {
      this.deletingIds.delete(formation.id);
    }
  }
}
