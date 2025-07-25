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

  editingCourseId: number | null = null;
  selectedFileMap: { [courseId: number]: File } = {};
  isEditMode: boolean = false;
  sections: Section[] = [];
  newSectionTitle: string = '';
  editingSectionId: number | null = null;
  coursesBySection: { [key: number]: Course[] } = {};
  constructor(
    private route: ActivatedRoute,
    private courseService: CourseService,
    private formationService: FormationService,
    private sanitizer: DomSanitizer,
    private sectionService: SectionService,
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
    this.loadSections();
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
  loadSections(): void {
    this.sectionService.getSectionsByFormation(this.formationId).subscribe({
      next: (data: Section[]) => {
        this.sections = data;
        this.groupCoursesBySection();
      },
      error: (err) => console.error('Erreur de chargement des sections', err)
    });
  }

  extractFileName(url: string): string {
    if (!url) return '';
    return url.split('/').pop()!;
  }
  expandedCourseId: number | null = null;

  toggleCourse(courseId: number): void {
    this.expandedCourseId = this.expandedCourseId === courseId ? null : courseId;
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
  saveSectionTitle(section: Section) {
    this.sectionService.updateSection(section.id, section.title).subscribe(updated => {
      section.title = updated.title;
      this.editingSectionId = null;
    });
  }

  deleteSection(sectionId: number) {
    if (confirm("Supprimer cette section ?")) {
      this.sectionService.deleteSection(sectionId).subscribe(() => {
        this.sections = this.sections.filter(s => s.id !== sectionId);
        delete this.coursesBySection[sectionId];
      });
    }
  }
  expandedSections: { [key: number]: boolean } = {};

  toggleSection(sectionId: number): void {
    const isCurrentlyExpanded = this.expandedSections[sectionId];
    this.expandedSections = {}; // Ferme toutes
    if (!isCurrentlyExpanded) {
      this.expandedSections[sectionId] = true; // Ouvre celle cliquée
    }
  }

  // 🔽 Cours
  redirectToCreateCourse(sectionId: number): void {
    this.router.navigate(['/admin/adminadd-course'], {
      queryParams: {
        formationId: this.formationId,
        sectionId: sectionId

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
  toggleEditMode(): void {
    this.isEditMode = !this.isEditMode;
  }

  exportCourses(): void {
    console.log("Fonction d'export en cours...");
  }


  hasCourses(sectionId: number): boolean {
    return !!this.coursesBySection?.[sectionId]?.length;
  }

}
