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
    Swal.fire({
      title: 'Delete this training?',
      html: `Do you really want to delete <b>${formation.title}</b>?<br><small>This action cannot be undone.</small>`,
      imageUrl: 'assets/img/recycle-bin.png',
      imageWidth: 70,
      imageHeight: 70,
      imageAlt: 'Recycle bin',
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
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await firstValueFrom(this.formationService.deleteFormation(formation.id));

          // ✅ Remove from list
          this.myFormations = this.myFormations.filter(f => f.id !== formation.id);

          // ✅ Success toast
          Swal.mixin({
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 2000,
            timerProgressBar: true
          }).fire({
            icon: 'success',
            title: 'Deleted!',
            text: 'The training has been successfully removed.'
          });
        } catch (err: any) {
          console.error('Error while deleting training', err);

          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: err?.error?.message || err?.message || 'Something went wrong while deleting this training.',
            background: '#f9f9f9',
            customClass: { popup: 'animate__animated animate__shakeX' }
          });
        }
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        // ✅ Cancel toast
        Swal.mixin({
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 2000,
          timerProgressBar: true
        }).fire({
          icon: 'info',
          title: 'Cancelled',
          text: 'The training was not deleted.'
        });
      }
    });
  }



}
