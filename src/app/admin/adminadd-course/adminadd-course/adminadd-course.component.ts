import { Component } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import { ActivatedRoute, Router } from "@angular/router";

@Component({
  selector: 'app-adminadd-course',
  templateUrl: './adminadd-course.component.html',
  styleUrls: ['./adminadd-course.component.css']
})
export class AdminaddCourseComponent {
  course = {
    title: '',
    type: '',
    sectionId: 0 // ✅ ajoute ça ici
  };
  selectedFile: File | null = null;
  formationId!: number;

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.formationId = +params['formationId'];
      this.course.sectionId = +params['sectionId']; // ✅ récupère sectionId aussi

    });
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  submitCourse() {
    const formData = new FormData();
    if (this.selectedFile) {
      formData.append("file", this.selectedFile);
    }

    formData.append("title", this.course.title);
    formData.append("type", this.course.type);
    formData.append("sectionId", this.course.sectionId.toString()); // ✅ important

    this.http.post(`http://localhost:8088/api/courses/formation/${this.formationId}/upload`, formData)
      .subscribe(() => {
        alert("Cours ajouté avec succès !");
        this.router.navigate(['/admin/formation', this.formationId]);
      });
  }
}
