import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SectionService } from '../../services/section.service';
import { FormationService } from '../../services/formation.service';
import { Formation } from '../../models/formation';

@Component({
  selector: 'app-addsection',
  templateUrl: './addsection.component.html',
  styleUrls: ['./addsection.component.css']
})
export class AddsectionComponent implements OnInit {
  sectionTitle: string = '';
  courseContent: string = '';
  courseType: string = 'pdf';
  formationId!: number;
  formations: Formation[] = [];

  selectedFile?: File;

  constructor(
    private sectionService: SectionService,
    private router: Router,
    public formationService: FormationService
  ) {}

  ngOnInit(): void {
    this.formationService.getAllFormations().subscribe({
      next: (data) => this.formations = data,
      error: (err) => console.error('Erreur lors du chargement des formations :', err)
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
    }
  }

  onSubmit(): void {
    const formData = new FormData();
    formData.append('sectionTitle', this.sectionTitle);
    formData.append('courseType', this.courseType);
    formData.append('formationId', this.formationId.toString());

    if (this.courseType === 'rich') {
      formData.append('courseContent', this.courseContent);
    } else {
      if (!this.selectedFile) {
        alert('Veuillez sélectionner un fichier.');
        return;
      }
      formData.append('upload', this.selectedFile);
    }

    this.sectionService.addSectionWithCourse(formData).subscribe({
      next: () => {
        alert('Section et cours ajoutés !');
      },
      error: (err) => {
        console.error(err);
        alert("Erreur lors de l'ajout");
      }
    });
  }
}
