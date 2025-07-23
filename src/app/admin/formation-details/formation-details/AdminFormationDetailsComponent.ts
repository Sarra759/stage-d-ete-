import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer, SafeHtml } from "@angular/platform-browser";
import { CourseService } from 'src/app/services/course.service';
import { Course } from 'src/app/models/course';
import { FormationService } from 'src/app/services/formation.service';
import { SectionService, Section } from "src/app/services/section.service";

@Component({
  selector: 'app-formation-details',
  templateUrl: './AdminFormationDetailsComponent.html',
  styleUrls: ['./AdminFormationDetailsComponent.css']
})
export class AdminFormationDetailsComponent implements OnInit {
  formationId!: number;
  courses: Course[] = [];
  formateurName: string = '';
  userId!: number;
  userRole: string = '';
  sections: Section[] = [];
  newSectionTitle: string = '';
  editingSectionId: number | null = null;
  coursesBySection: { [key: number]: Course[] } = {};
  expandedSections: { [key: number]: boolean } = {};
  editingCourseId: number | null = null;
  selectedFileMap: { [courseId: number]: File } = {};
  isEditMode: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private courseService: CourseService,
    private formationService: FormationService,
    private sanitizer: DomSanitizer,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.formationId = Number(this.route.snapshot.paramMap.get('id'));
    this.userId = Number(sessionStorage.getItem('userId'));
    this.userRole = (sessionStorage.getItem('role') || '').toLowerCase();
    console.log('🎯 Rôle utilisateur chargé :', this.userRole);
    console.log('Role connecté = ', this.userRole);  // ➕ à vérifier dans console

    if (this.userRole !== 'admin') {
      this.router.navigate(['/unauthorized']);  // ou une autre page
      return;
    }
    this.loadCourses();
  }

  // 🔽 Chargement
  loadCourses(): void {
    this.courseService.getCoursesByFormation(this.formationId).subscribe({
      next: (data: Course[]) => {
        this.courses = data;
        this.groupCoursesBySection();
      },
      error: (err) => console.error('Erreur de chargement des cours', err)
    });
  }


  extractFileName(url: string): string {
    if (!url) return '';
    return url.split('/').pop()!;
  }

  groupCoursesBySection(): void {
    const previousExpanded = { ...this.expandedSections }; // Sauvegarde des états

    this.coursesBySection = {};

    for (const course of this.courses) {
      // ✅ Ne pas inclure les cours sans sectionId valide
      if (!course.sectionId) continue;

      const sectionId = course.sectionId;
      if (!this.coursesBySection[sectionId]) {
        this.coursesBySection[sectionId] = [];
      }
      this.coursesBySection[sectionId].push(course);
    }

    // ✅ Initialiser les sections comme fermées par défaut si pas encore dans le tableau
    this.sections.forEach(section => {
      if (!(section.id in previousExpanded)) {
        previousExpanded[section.id] = false;
      }
    });

    this.expandedSections = previousExpanded;
  }

  // 🔽 Sections


  hasCourses(sectionId: number): boolean {
    return !!this.coursesBySection?.[sectionId]?.length;
  }

  expandedCourseId: number | null = null;

  toggleCourse(courseId: number): void {
    this.expandedCourseId = this.expandedCourseId === courseId ? null : courseId;
  }





  // 🔽 Cours
  redirectToCreateCourse(): void {
    this.router.navigate(['/admin/adminadd-course'], {
      queryParams: {
        formationId: this.formationId,
      }
    });
  }

  openAddCourseDialog(type: 'pdf' | 'video') {
    this.router.navigate(['/create-course'], {
      queryParams: {
        formationId: this.formationId,
        type: type
      }
    });
  }

  sanitize(content: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(content);
  }

  startEdit(courseId: number) {
    this.editingCourseId = courseId;
  }

  cancelEdit() {
    this.editingCourseId = null;
  }

  onFileChange(event: any, courseId: number) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFileMap[courseId] = file;
      const course = this.courses.find(c => c.id === courseId);
      if (course) {
        course.title = file.name;
      }
    }
  }


  onEditCourse(course: Course) {
    const file = this.selectedFileMap[course.id];
    if (!file) {
      this.courseService.updateCourse(course.id!, course.title, course.type).subscribe(() => {
        this.editingCourseId = null;
        alert("✅ Cours mis à jour sans changer de fichier !");
      });
      return;
    }

    this.courseService.updateCourseWithFile(course.id!, file, course.title, course.type).subscribe({
      next: updated => {
        Object.assign(course, updated);
        this.editingCourseId = null;
        alert("✅ Cours mis à jour !");
      },
      error: e => alert("❌ Erreur : " + e.message)
    });
  }

  deleteCourse(courseId: number): void {
    if (confirm('Voulez-vous vraiment supprimer ce cours ?')) {
      this.courseService.delete(courseId).subscribe({
        next: () => {
          this.courses = this.courses.filter(c => c.id !== courseId);
        },
        error: err => {
          console.error('Erreur de suppression', err);
          alert("Erreur lors de la suppression du cours.");
        }
      });
    }
  }

  toggleEditMode(): void {
    this.isEditMode = !this.isEditMode;
  }

  exportCourses(): void {
    console.log("Fonction d'export en cours...");
  }




}
