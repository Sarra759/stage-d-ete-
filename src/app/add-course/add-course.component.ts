import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-add-course',
  templateUrl: './add-course.component.html',
  styleUrls: ['./add-course.component.css']
})
export class AddCourseComponent implements OnInit {
  courseContent: string = '';
  course = {
    title: '',
    type: ''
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
    });
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  submitCourse() {
    const formData = new FormData();
    formData.append("file", this.selectedFile!);
    formData.append("title", this.course.title);
    formData.append("type", this.course.type);

    this.http.post(`http://localhost:8088/api/courses/formation/${this.formationId}/upload`, formData)
      .subscribe((response: any) => {
        alert("Cours ajouté avec succès !");
        this.router.navigate(['/formation', this.formationId]);
      });
  }
}
