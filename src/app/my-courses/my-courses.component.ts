import { Component, OnInit } from '@angular/core';
import {FormationLight, FormationService} from 'src/app/services/formation.service';
import { Formation } from 'src/app/models/formation';

@Component({
  selector: 'app-my-courses',
  templateUrl: './my-courses.component.html',
  styleUrls: ['./my-courses.component.css']
})
export class MyCoursesComponent implements OnInit {
  connectedUserName: string = '';
  myFormations: FormationLight[] = [];

  constructor(private formationService: FormationService) {}

  ngOnInit(): void {
    const userId = Number(sessionStorage.getItem("userId"));
    this.connectedUserName = sessionStorage.getItem("name") || '';

    this.formationService.getLightFormationsByUser(userId).subscribe({
      next: data => this.myFormations = data,
      error: err => console.error("Erreur de récupération", err)
    });
  }
}
