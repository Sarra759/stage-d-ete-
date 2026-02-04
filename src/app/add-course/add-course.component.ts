import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from "sweetalert2";

@Component({
  selector: 'app-add-course',
  templateUrl: './add-course.component.html',
  styleUrls: ['./add-course.component.css']
})
export class AddCourseComponent implements OnInit {

  course = {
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

    formData.append("type", this.course.type);
    formData.append("sectionId", this.course.sectionId.toString()); // ✅ important

    this.http.post(`http://localhost:8088/api/courses/formation/${this.formationId}/upload`, formData)
      .subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Course Added',
            text: 'Your course has been successfully uploaded!',
            showConfirmButton: false,
            timer: 2000
          });
          this.router.navigate(['/formation', this.formationId]);
        },
        error: (err) => {
          Swal.fire({
            icon: 'error',
            title: 'Upload Failed',
            text: err?.error?.message || 'An error occurred while uploading the course.',
          });
        }
      });
  }
}
