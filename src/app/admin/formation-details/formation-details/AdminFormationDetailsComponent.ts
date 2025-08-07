import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer, SafeHtml } from "@angular/platform-browser";
import { CourseService } from 'src/app/services/course.service';
import { Course } from 'src/app/models/course';
import { FormationService } from 'src/app/services/formation.service';
import { SectionService, Section } from "src/app/services/section.service";
import Swal from 'sweetalert2';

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
        console.log('Cours chargés :', this.courses); // ← ajoute ça ici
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

  saveCourse(course: Course): void {
    this.onEditCourse(course);
  }
  deleteSection(sectionId: number): void {
    this.sectionService.deleteSection(sectionId).subscribe(() => {
      this.sections = this.sections.filter(s => s.id !== sectionId);
      delete this.coursesBySection[sectionId];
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
  encodeUrl(url: string): string {
    return encodeURI(url);
  }
  loading: boolean = false;


  getSectionStats(sectionId: number): string {
    const count = this.coursesBySection[sectionId]?.length || 0;
    return count === 0 ? 'Aucun contenu' : `${count} contenu${count > 1 ? 's' : ''}`;
  }
  getSafeVideoUrl(rawUrl: string | undefined): any {
    if (!rawUrl) return '';
    return this.sanitizer.bypassSecurityTrustResourceUrl(rawUrl);
  }

  cancelEditSection(): void {
    this.editingSectionId = null;
  }
  onMetadataLoaded(event: Event, course: Course): void {
    const videoElement = event.target as HTMLVideoElement;
    course.duration = videoElement.duration;
  }

  formatDuration(seconds: number | undefined): string {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' + secs : secs}`;
  }


  addCourseToSection(sectionId: number): void {
    this.redirectToCreateCourse(sectionId);
  }

  confirmDeleteCourse(course: Course): void {
    if (confirm(`Supprimer le cours "${course.title}" ?`)) {
      this.deleteCourse(course.id!);
    }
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


  getSafeFileUrl(rawUrl: string | undefined): string {
    if (!rawUrl) return ''; // ou une valeur par défaut
    const parts = rawUrl.split('/');
    const base = parts.slice(0, -1).join('/');
    const file = encodeURIComponent(parts[parts.length - 1]);
    return `${base}/${file}`;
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
    this.router.navigate(['/admin/adminadd-course1'], {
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
      const sectionId = course.sectionId;
      if (!sectionId) continue; // Ne traite pas les cours sans section

      if (!this.coursesBySection[sectionId]) {
        this.coursesBySection[sectionId] = [];
      }
      this.coursesBySection[sectionId].push(course);
    }
  }
  confirmDeleteSection(section: Section): void {
    Swal.fire({
      title: 'Are you sure?',
      text: `Do you really want to delete the section "${section.title}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, delete it',
      cancelButtonText: 'Cancel'
    }).then((result) => {
      if (result.isConfirmed) {
        this.deleteSection(section.id);
        Swal.fire({
          icon: 'success',
          title: 'Deleted!',
          text: 'The section has been deleted.',
          timer: 1500,
          showConfirmButton: false
        });
      }
    });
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
  openHelpModal(): void {
    Swal.fire({
      icon: 'info',
      title: 'Training Module Management',
      html: `
      <p>This dashboard allows administrators to organize and manage educational content by thematic sections.</p>
      <ul style="text-align: left;">
        <li><strong>Edit Mode:</strong> Enable editing to modify section titles or manage training content.</li>
        <li><strong>Add Content:</strong> Insert videos, PDF documents, or HTML-based material in each section.</li>
        <li><strong>Save Changes:</strong> Ensure you save after any modification to avoid data loss.</li>
        <li><strong>Section Control:</strong> Expand sections to view or edit their content. You can also rename or delete them.</li>
        <li><strong>Course Management:</strong> Edit, delete, or update course files directly within each section.</li>
      </ul>
      <p class="mt-2">If you encounter any issues, please refer to the internal documentation or support team.</p>
    `,
      confirmButtonText: 'Got it!',
      confirmButtonColor: '#3085d6',
      width: 700
    });
  }


}
