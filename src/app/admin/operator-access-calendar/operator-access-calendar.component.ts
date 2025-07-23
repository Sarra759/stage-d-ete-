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
  public eventSettings: any = { dataSource: [] };

  constructor(
    private route: ActivatedRoute,
    private courseService: CourseService
  ) {}

  loadAccesses() {
    const formationId = 1;

    this.courseService.getPlannedAccessesByFormation(formationId).subscribe({
      next: (data) => {
        console.log("📅 Accès planifiés reçus:", data);

        this.eventSettings = {
          dataSource: data.map((access: any, index: number) => {
            let imageBase64 = access.imageBase64;
            let fullImageUrl: string | null = null;

            if (imageBase64) {
              fullImageUrl = imageBase64.startsWith('data:image')
                ? imageBase64
                : `data:image/jpeg;base64,${imageBase64}`;
            }

            return {
              Id: index + 1,
              Subject: `👤 ${access.userName} va accéder au cours ${access.courseTitle} appartenant à la formation ${access.formationTitle}`,
              StartTime: new Date(access.accessDate),
              EndTime: new Date(new Date(access.accessDate).getTime() + 60 * 60 * 1000), // +1 heure
              IsAllDay: false,

              ImageUrl: fullImageUrl
            };
          }),
          fields: {
            subject: { name: 'Subject' },
            startTime: { name: 'StartTime' },
            endTime: { name: 'EndTime' },
            isAllDay: { name: 'IsAllDay' }
          }
        };

        console.log("🖼️ Image du 1er événement:", this.eventSettings.dataSource[0].ImageUrl);
        console.log("✅ Events prêts à afficher:", this.eventSettings);
      },
      error: err => console.error('❌ Erreur accès planifiés', err)
    });
  }

  ngOnInit(): void {
    this.userId = Number(this.route.snapshot.paramMap.get('userId'));
    this.loadAccesses();
  }

  onPopupOpen(args: any): void {
    args.cancel = true;
  }

}
