import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CourseService } from 'src/app/services/course.service';

@Component({
  selector: 'app-operator-access-calendar',
  templateUrl: './operator-access-calendar.component.html',
  styleUrls: ['./operator-access-calendar.component.css']
})
export class OperatorAccessCalendarComponent implements OnInit {
  userId!: number;
  public selectedDate: Date = new Date();

  // ✅ Calendrier vide
  public eventSettings: any = { dataSource: [] };

  constructor(
    private route: ActivatedRoute,
    private courseService: CourseService
  ) {}

  ngOnInit(): void {
    this.userId = Number(this.route.snapshot.paramMap.get('userId'));

    // ⚠️ Ne charge pas les accès → calendrier reste vide
    // this.loadAccesses();
  }

  // Garde la fonction si tu veux l'utiliser plus tard


  onPopupOpen(args: any): void {
    args.cancel = true; // empêche les popups
  }
}
