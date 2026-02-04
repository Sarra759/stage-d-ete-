import {Component, OnInit, TemplateRef, ViewChild} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer, SafeHtml } from "@angular/platform-browser";
import { CourseService } from 'src/app/services/course.service';
import { Course } from 'src/app/models/course';
import { FormationService } from 'src/app/services/formation.service';
import { SectionService, Section } from "src/app/services/section.service";
import Swal from 'sweetalert2';
import {Formation} from "../../../models/formation";
import {Quiz, QuizService} from "../../../services/quiz.service";
import {MatDialog, MatDialogRef} from "@angular/material/dialog";
import {UserService} from "../../../services/user-service.service";
import {catchError, switchMap, tap} from "rxjs/operators";
import {forkJoin, of} from "rxjs";

@Component({
  selector: 'app-formation-details',
  templateUrl: './AdminFormationDetailsComponent.html',
  styleUrls: ['./AdminFormationDetailsComponent.css']
})
export class AdminFormationDetailsComponent implements OnInit {
  @ViewChild('accessDialog') accessDialogTemplate!: TemplateRef<any>;

  formationId!: number;
  userId!: number;
  userRole: string = '';
  formateurId!: number;
  formateurName: string = '';
  formateurImage?: string;
  formationDescription: string = '';
  formationLoaded = false;
  formationTitle: string = '';
  formation!: Formation;
  selectedCourse: Course | null = null;
  courseLoading = false;

  menuMap: { [key: number]: any } = {};
  isFormateurDeCetteFormation = false;
  isCreateurDeCetteFormation = false;
  canManageQuizzes = false;

  courses: Course[] = [];
  coursesBySection: { [key: number]: Course[] } = {};
  sections: Section[] = [];
  quizzes: Quiz[] = [];
  isEditMode = true;
  editingCourseId: number | null = null;
  editingSectionId: number | null = null;
  selectedFileMap: { [courseId: number]: File } = {};
  viewedCourses = new Set<number>();
  expandedCourseId: number | null = null;
  expandedSections: { [key: number]: boolean } = {};

  activeTab: string = 'description';

  operatorSearch: string = '';
  operateurs: any[] = [];
  formationMembers: { id: number; name: string; email: string; role: string }[] = [];

  showSelector: Record<number, boolean> = {};
  selectedUsersByCourse: Record<number, Set<number>> = {};
  selectedSectionId: number | null = null;
  accessDialogCourseId: number | null = null;

  coursesLoading = false;
  membersLoading = false;
  showMembers = false;

  isAccessLoading = false;
  private accessDialogRef?: MatDialogRef<any>;

  newSectionTitle: string = '';

  constructor(
    private route: ActivatedRoute,
    private courseService: CourseService,
    private formationService: FormationService,
    private userService: UserService,
    private sanitizer: DomSanitizer,
    private dialog: MatDialog,
    private quizService: QuizService,
    private sectionService: SectionService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.formationId = Number(this.route.snapshot.paramMap.get('id'));
    this.userId = Number(sessionStorage.getItem('userId'));
    this.userRole = (sessionStorage.getItem('role') || '').toLowerCase();

    this.formationService.getFormationDTOById(this.formationId).pipe(
      tap((formation: Formation) => {
        this.formation = formation;
        this.formateurName = formation.formateurName;
        this.formateurId = formation.formateurId;
        this.formateurImage = formation.formateurImage
          ? (formation.formateurImage.startsWith('data:image')
            ? formation.formateurImage
            : `data:image/png;base64,${formation.formateurImage}`)
          : undefined;
        this.formationDescription = formation.description;
        this.formationTitle = formation.title;
        this.formationLoaded = true;
        this.isFormateurDeCetteFormation = this.userId === formation.formateurId;
        this.isCreateurDeCetteFormation = this.userId === (formation.createdById ?? -1);
        this.canManageQuizzes = this.isFormateurDeCetteFormation || this.isCreateurDeCetteFormation;
      }),
      switchMap(f =>
        this.userService.getOperateursFiltrés(
          f.departmentId ?? null,
          f.categoryId ?? null,
          f.lineIds ?? [],          // ✅ toutes les lignes
          'Operateur'
        )
      )

    ).subscribe({
      next: users => this.operateurs = users,
      error: err => console.error('Erreur chargement formation/opérateurs', err)
    });

    this.loadCourses();
    this.loadFormationMembers();
    this.restoreViewedFromServer();   // ⬅️ au lieu de localStorage

    this.loadSections();
  }

  loadFormationDetails(): void {
    this.formationService.getFormationDTOById(this.formationId).subscribe({
      next: (formation: Formation) => {
        this.formation = formation;

        this.formateurName = formation.formateurName;
        this.formateurId = formation.formateurId;

        this.formateurImage = formation.formateurImage
          ? (formation.formateurImage.startsWith('data:image')
            ? formation.formateurImage
            : `data:image/png;base64,${formation.formateurImage}`)
          : undefined;

        this.formationDescription = formation.description;
        this.formationTitle = formation.title;
        this.formationLoaded = true;

        this.isFormateurDeCetteFormation = this.userId === formation.formateurId;
        this.isCreateurDeCetteFormation = this.userId === (formation.createdById ?? -1);
        this.canManageQuizzes = this.isFormateurDeCetteFormation || this.isCreateurDeCetteFormation;

        // ✅ filtre opérateurs par IDs (dept/category/line)
        const deptId = formation.departmentId ?? null;
        const catId = formation.categoryId ?? null;

        const lineIds = formation.lineIds ?? [];
        this.userService.getOperateursFiltrés(deptId, catId, lineIds, 'Operateur')
          .subscribe({
            next: users => this.operateurs = users,
            error: err => console.error('Erreur chargement opérateurs filtrés', err)
          });
      },
      error: err => console.error('Erreur de chargement de la formation', err)
    });
  }


  loadCourses(): void {
    this.coursesLoading = true;

    this.courseService.getCoursesVisible(this.formationId, this.userId, this.userRole).subscribe({
      next: data => {
        this.courses = data;
        this.groupCoursesBySection();
        this.restoreViewedFromServer();   // ⬅️ au lieu de localStorage

// ✅ Regroupe les cours dans les sections après chargement
        this.coursesLoading = false;
      },
      error: err => {
        console.error('Erreur chargement cours visibles', err);
        this.coursesLoading = false;
      }
    });
  }

  toggleSection(sectionId: number): void {
    const isCurrentlyExpanded = this.expandedSections[sectionId];
    this.expandedSections = {}; // Ferme toutes
    if (!isCurrentlyExpanded) {
      this.expandedSections[sectionId] = true; // Ouvre celle cliquée
    }
  }


  onEditCourse(course: Course): void {
    const file = this.selectedFileMap[course.id];

    if (!file) {
      this.courseService.updateCourse(course.id!, course.title, course.type).subscribe({
        next: () => {
          this.editingCourseId = null;
          Swal.fire({
            icon: 'success',
            title: 'Course Updated',
            text: 'The course was updated without changing the file.',
            showConfirmButton: false,
            timer: 2000
          });
        },
        error: (err) => {
          Swal.fire({
            icon: 'error',
            title: 'Update Failed',
            text: err?.error?.message || 'An error occurred while updating the course.',
          });
        }
      });
      return;
    }

    this.courseService.updateCourseWithFile(course.id!, file, course.title, course.type).subscribe({
      next: updated => {
        Object.assign(course, updated);
        this.editingCourseId = null;
        Swal.fire({
          icon: 'success',
          title: 'Course Updated',
          text: 'The course and its file were successfully updated!',
          showConfirmButton: false,
          timer: 2000
        });
      },
      error: e => {
        Swal.fire({
          icon: 'error',
          title: 'Update Failed',
          text: e?.message || 'An error occurred while updating the course.',
        });
      }
    });
  }
  deleteCourse(courseId: number): void {
    Swal.fire({
      title: 'Delete this course?',
      text: 'This action cannot be undone.',
      imageUrl: 'assets/img/recycle-bin.png', // 🗑️ custom icon
      imageWidth: 70,
      imageHeight: 70,
      imageAlt: 'Trash bin',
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
        this.courseService.delete(courseId).subscribe({
          next: () => {
            // ✅ Supprimer du tableau
            this.courses = this.courses.filter(c => c.id !== courseId);

            // ✅ Recalculer les sections (important pour rafraîchir l’UI)
            this.groupCoursesBySection();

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
              text: 'The course has been successfully removed.'
            });
          },
          error: (err) => {
            console.error('Error while deleting course', err);
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'Something went wrong while deleting this course.',
              background: '#f9f9f9',
              customClass: { popup: 'animate__animated animate__shakeX' }
            });
          }
        });
      }
      else if (result.dismiss === Swal.DismissReason.cancel) {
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
          text: 'The course was not deleted.'
        });
      }
    });
  }



  markCourseAsViewed(courseId: number): void {
    if (this.viewedCourses.has(courseId)) return;
    this.viewedCourses.add(courseId);
    localStorage.setItem(this.viewedKey(courseId), '1');     // ✅ persiste en local

    this.courseService.recordRealAccess(courseId, this.userId).subscribe({
      next: () => console.log(`✅ Cours ${courseId} marqué comme consulté.`),
      error: err => console.error(`❌ Erreur enregistrement accès réel`, err)
    });
  }

  toggleSelector(courseId: number): void {
    this.showSelector[courseId] = !this.showSelector[courseId];
    if (!this.selectedUsersByCourse[courseId]) {
      this.selectedUsersByCourse[courseId] = new Set<number>();
    }
  }

  toggleUserSelection(courseId: number, userId: number, isChecked: boolean): void {
    const selected = this.selectedUsersByCourse[courseId] ?? new Set<number>();
    this.selectedUsersByCourse[courseId] = selected;

    if (isChecked) {
      selected.add(userId);
    } else {
      selected.delete(userId);
    }
  }

  redirectToCreateCourse(sectionId?: number): void {
    this.router.navigate(['/admin/adminadd-course1'], {
      queryParams: {
        formationId: this.formationId,
        sectionId: sectionId   // ⬅️ ajouté
      }
    });
  }


  openAddCourseDialog(type: 'pdf' | 'video'): void {
    this.router.navigate(['/create-course'], {
      queryParams: {
        formationId: this.formationId,
        type: type
      }
    });
  }

  get filteredOperateurs() {
    const q = (this.operatorSearch || '').trim().toLowerCase();
    if (!q) return this.operateurs;
    return this.operateurs.filter(o =>
      (o.name || '').toLowerCase().includes(q) ||
      (o.email || '').toLowerCase().includes(q)
    );
  }

  sanitize(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  extractFileName(url: string): string {
    return url?.split('/').pop() ?? '';
  }

  toggleEditMode(): void {
    this.isEditMode = !this.isEditMode;
  }

  exportCourses(): void {
    console.log("Fonction d'export en cours...");
  }

  setActiveTab(tabId: string): void {
    this.activeTab = tabId;
  }

  fetchOperateurs(): void {
    this.formationService.getFormationDTOById(this.formationId).subscribe({
      next: (formation: Formation) => {
        const deptId = formation.departmentId ?? null;
        const catId = formation.categoryId ?? null;
        const lineIds = formation.lineIds ?? [];
        this.userService.getOperateursFiltrés(deptId, catId, lineIds, 'Operateur').subscribe({
          next: users => this.operateurs = users,
          error: err => console.error('Erreur chargement opérateurs filtrés', err)
        });
      },
      error: err => console.error('Erreur de récupération de la formation', err)
    });
  }

  loadSections(): void {
    this.sectionService.getSectionsByFormation(this.formationId).subscribe({
      next: (data: Section[]) => {
        this.sections = data;
        this.groupCoursesBySection();
      },
      error: (err) => console.error('Erreur de chargement des sections', err)
    });
  }


  groupCoursesBySection(): void {
    this.coursesBySection = {};
    for (const course of this.courses) {
      const sectionId = course.sectionId || 0;
      if (!this.coursesBySection[sectionId]) {
        this.coursesBySection[sectionId] = [];
      }
      this.coursesBySection[sectionId].push(course);
    }
  }

  toggleCourse(courseId: number): void {
    this.expandedCourseId = this.expandedCourseId === courseId ? null : courseId;
  }

  hideCourseFromOthers(courseId: number): void {
    console.log(`Cours ${courseId} caché sauf au formateur.`);
    alert("Ce cours sera désormais visible uniquement par le formateur.");
  }



  openAccessDialog(courseId: number): void {
    this.accessDialogCourseId = courseId;
    this.isAccessLoading = true;

    // 1) Ouvrir la modale IMMÉDIATEMENT (pas après les appels HTTP)
    this.accessDialogRef = this.dialog.open(this.accessDialogTemplate, {
      width: '480px',
      disableClose: true,      // ← empêche fermeture au clic extérieur/ESC
      autoFocus: false,        // ← évite des soucis de focus
      restoreFocus: false,     // ← évite la reprise de focus du mat-menu
      closeOnNavigation: false // ← ne se ferme pas sur navigation
    });

    // 2) Préparer les flux
    const deptId = this.formation?.departmentId ?? null;
    const catId = this.formation?.categoryId ?? null;
    const lineIds = this.formation?.lineIds ?? [];
    const operators$ = this.operateurs?.length
      ? of(this.operateurs)
      : this.userService.getOperateursFiltrés(deptId, catId, lineIds, 'Operateur')
        .pipe(catchError(() => of([])));

    const accessIds$ = this.courseService.getAccessUserIds(courseId)
      .pipe(catchError(() => of([])));

    // 3) Charger en parallèle puis mettre à jour l’UI
    forkJoin([operators$, accessIds$]).subscribe({
      next: ([ops, ids]: [any[], number[]]) => {
        this.operateurs = ops || [];
        this.selectedUsersByCourse[courseId] = new Set(ids || []);
        this.isAccessLoading = false;
      },
      error: _ => {
        this.isAccessLoading = false;
        alert('⚠️ Impossible de charger les données.');
      }
    });
  }

// Optionnel : fermer proprement dans confirmSelection/cancel
  confirmSelection(): void {
    const userIds = Array.from(this.selectedUsersByCourse[this.accessDialogCourseId!] || []);
    this.courseService.grantAccessToMultiple(this.accessDialogCourseId!, userIds).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Access Granted',
          text: 'Users have been successfully assigned to this course.',
          timer: 2000,
          showConfirmButton: false
        });
        this.accessDialogRef?.close();  // ✅ closes the dialog
      },
      error: () => {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'An error occurred while granting access. Please try again.'
        });
      }
    });
  }
  onSelectionChange(event: any): void {
    const selectedIds: number[] = event.source.selectedOptions.selected.map((option: any) => option.value);

    if (this.accessDialogCourseId !== null) {
      this.selectedUsersByCourse[this.accessDialogCourseId] = new Set(selectedIds);
    }

    console.log("🟢 Nouvelle sélection :", selectedIds);
  }
  trackByUserId = (_: number, u: any) => u.id;

  toggleVisibility(course: Course): void {
    this.courseService.toggleVisibility(course.id!).subscribe({
      next: () => {
        course.visibleByFormateurOnly = !course.visibleByFormateurOnly;

        alert(
          course.visibleByFormateurOnly
            ? '👁️ Cours désormais visible uniquement par le formateur.'
            : '👁️ Cours redevenu visible pour les opérateurs/cadres.'
        );

        this.loadCourses(); // ✅ Recharge propre
      },
      error: err => {
        console.error("❌ Erreur changement visibilité", err);
        alert("Erreur lors du changement de visibilité.");
      }
    });
  }

  openCourse(course: Course): void {
    if (!course?.id) return;

    // 👉 On remplace l'ouverture externe par la sélection interne
    this.selectedCourse = course;

    // ✅ Marquer comme consulté (progression)
    this.markCourseAsViewed(course.id);
  }


  loadFormationMembers(): void {
    this.membersLoading = true;
    this.formationService.getFormationMembers(this.formationId).subscribe({
      next: members => {
        this.formationMembers = members;
        this.membersLoading = false;
      },
      error: err => {
        console.error('Erreur chargement membres', err);
        this.membersLoading = false;
      }
    });
  }
  deleteSection(sectionId: number): void {
    this.sectionService.deleteSection(sectionId).subscribe(() => {
      this.sections = this.sections.filter(s => s.id !== sectionId);
      delete this.coursesBySection[sectionId];
    });
  }
  toggleShowMembers(): void {
    this.showMembers = !this.showMembers;
  }

  hasCourses(sectionId: number): boolean {
    return !!this.coursesBySection?.[sectionId]?.length;
  }




// FormationDetailsComponent.ts
  private viewedKey(courseId: number) {
    return `viewed:${this.userId}:${courseId}`;
  }
  private restoreViewedFromServer() {
    this.viewedCourses.clear();
    this.courseService.getViewedCourseIds(this.formationId, this.userId)
      .subscribe(ids => this.viewedCourses = new Set(ids || []));
  }

  addSection(): void {
    if (!this.newSectionTitle.trim()) return;
    this.sectionService.createSection(this.formationId, { title: this.newSectionTitle }).subscribe(section => {
      this.sections.push(section);
      this.newSectionTitle = '';
      this.coursesBySection[section.id] = [];
    });
  }
  startEditSection(sectionId: number) {
    this.editingSectionId = sectionId;
  }




  startEdit(courseId: number) {
    this.editingCourseId = courseId;
  }

  cancelEdit() {
    this.editingCourseId = null;
  }

  saveSectionTitle(section: Section) {
    this.sectionService.updateSection(section.id, section.title).subscribe(updated => {
      section.title = updated.title;
      this.editingSectionId = null;
    });
  }
  addCourseToSection(sectionId: number): void {
    this.redirectToCreateCourse(sectionId);
  }
  onFileSelected(event: Event, courseId: number): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFileMap[courseId] = input.files[0];
      console.log("📂 Fichier sélectionné pour le cours", courseId, this.selectedFileMap[courseId]);
    }
  }

  safeUrl(url: string) {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }


}
