import { Component, OnInit } from '@angular/core';
import { UserService } from "../../services/user-service.service";
import { User } from "../../models/user";
import { MatSnackBar } from '@angular/material/snack-bar';
import Swal from "sweetalert2";

@Component({
  selector: 'app-profil',
  templateUrl: './profil.component.html',
  styleUrls: ['./profil.component.css']
})
export class ProfilComponent implements OnInit {
  user!: User;
  previewUrl: string | ArrayBuffer | null = null;
  selectedFile: File | null = null;

  constructor(private userService: UserService, private snackBar: MatSnackBar) {}
  hideOld = true;
  hideNew = true;

  departments: any[] = [];
  categories: any[] = [];
  lines: any[] = [];
  oldPassword: string = '';
  newPassword: string = '';
  confirmPassword: string = '';
  selectedDepartmentIds: number[] = [];
  selectedCategoryIds: number[] = [];
  selectedLineIds: number[] = [];

  ngOnInit(): void {
    const userId = sessionStorage.getItem('userId');
    if (userId) {
      this.userService.getUserById(+userId).subscribe({
        next: (data) => {
          this.user = data;

          // initialise correctement les sélections
          this.selectedDepartmentIds = data.departments?.map((d) => d.id) || [];
          this.selectedCategoryIds = data.categories?.map((c) => c.id) || [];
          this.selectedLineIds = data.lines?.map((l) => l.id) || [];
        },
        error: () => this.snackBar.open("Erreur de chargement du profil", "Fermer", { duration: 3000 })
      });
    }

    this.userService.getDepartments().subscribe(d => this.departments = d);
    this.userService.getCategoriesByDepartment(1).subscribe(c => this.categories = c);
    this.userService.getLinesByCategory(1).subscribe(l => this.lines = l);
  }

  // ✅ Helpers pour éviter les erreurs dans le template
  getDepartmentsList(): string {
    return this.user?.departments?.map(d => d.name).join(', ') || '—';
  }

  getCategoriesList(): string {
    return this.user?.categories?.map(c => c.name).join(', ') || '—';
  }

  getLinesList(): string {
    return this.user?.lines?.map(l => l.nom).join(', ') || '—';
  }

  getUserImage(): string {
    if (!this.user) return 'assets/img/default-avatar.png';

    // ⚡ Cas preview temporaire
    if (this.previewUrl) {
      return this.previewUrl as string;
    }

    // ⚡ Cas URL générée après upload
    if (this.user.imageBase64) {
      if (this.user.imageBase64.startsWith('http')) {
        return this.user.imageBase64; // déjà une URL complète
      }
      return `http://localhost:8088/files/${this.user.imageBase64}`; // filename backend
    }

    return 'assets/img/default-avatar.png';
  }

  onImageError(event: Event) {
    (event.target as HTMLImageElement).src = 'assets/img/default-avatar.png';
  }

  onFileSelected(event: any): void {
    this.selectedFile = event.target.files[0];
    if (this.selectedFile) {
      const reader = new FileReader();
      reader.onload = () => this.previewUrl = reader.result;
      reader.readAsDataURL(this.selectedFile);

      this.onUpload(); // upload direct
    }
  }

  onUpload(): void {
    if (!this.selectedFile || !this.user?.id) return;

    this.userService.uploadProfileImage(this.user.id, this.selectedFile).subscribe({
      next: (res) => {
        // ⚡ Sauvegarde seulement le filename
        this.user.imageBase64 = res.filename;

        // ⚡ Mets à jour sessionStorage (filename)
        sessionStorage.setItem('imageBase64', res.filename);

        this.previewUrl = null;
        this.snackBar.open("✅ Photo mise à jour avec succès", "Fermer", { duration: 3000 });
      },
      error: () => {
        this.snackBar.open("❌ Erreur lors du téléchargement", "Fermer", { duration: 3000 });
      }
    });
  }
  saveProfile(drawer: any): void {
    if (!this.user?.id) return;

    const payload = {
      name: this.user.name,
      email: this.user.email,
      skills: this.user.skills,
      departmentIds: this.selectedDepartmentIds,
      categoryIds: this.selectedCategoryIds,
      lineIds: this.selectedLineIds,
      imageBase64: this.user.imageBase64
    };

    this.userService.updateUser(this.user.id, payload).subscribe({
      next: (updated) => {
        // ✅ Mettre à jour l'objet user immédiatement
        this.user = {
          ...this.user,
          ...updated,
          departments: this.departments.filter(d => this.selectedDepartmentIds.includes(d.id)),
          categories: this.categories.filter(c => this.selectedCategoryIds.includes(c.id)),
          lines: this.lines.filter(l => this.selectedLineIds.includes(l.id))
        };

        // ✅ Mettre à jour sessionStorage de façon cohérente
        sessionStorage.setItem('name', this.user.name ?? '');
        sessionStorage.setItem('email', this.user.email ?? '');
        sessionStorage.setItem('role', this.user.role ?? '');

        if (this.user.imageBase64) {
          let imageData = this.user.imageBase64;
          if (!imageData.startsWith('data:image')) {
            imageData = 'data:image/png;base64,' + imageData; // 🔹 cohérent avec login
          }
          sessionStorage.setItem('imageBase64', imageData);
        }

        this.snackBar.open("✅ Profil mis à jour avec succès", "Fermer", { duration: 3000 });
        drawer.close();
      },
      error: () => {
        this.snackBar.open("❌ Erreur lors de la mise à jour", "Fermer", { duration: 3000 });
      }
    });
  }
  updatePassword(drawer: any) {
    if (!this.user || !this.user.id) {
      Swal.fire({
        icon: 'error',
        title: 'Utilisateur introuvable',
        text: 'Veuillez réessayer.',
        confirmButtonColor: '#1976d2'
      });
      return;
    }

    const userId: number = this.user.id;

    if (this.newPassword !== this.confirmPassword) {
      Swal.fire({
        icon: 'warning',
        title: 'Mot de passe non valide',
        text: 'Le nouveau mot de passe et sa confirmation ne correspondent pas.',
        confirmButtonColor: '#1976d2'
      });
      return;
    }

    this.userService.changePassword1(userId, this.oldPassword, this.newPassword, this.confirmPassword)
      .subscribe({
        next: (res: any) => {
          Swal.fire({
            icon: 'success',
            title: 'Mot de passe modifié',
            text: res.message || 'Votre mot de passe a été changé avec succès.',
            confirmButtonColor: '#1976d2'
          }).then(() => {
            drawer.close();
            this.oldPassword = '';
            this.newPassword = '';
            this.confirmPassword = '';
          });
        },
        error: (err) => {
          Swal.fire({
            icon: 'error',
            title: 'Erreur',
            text: err.error || 'Une erreur est survenue lors de la mise à jour du mot de passe.',
            confirmButtonColor: '#1976d2'
          });
        }
      });
  }




}
