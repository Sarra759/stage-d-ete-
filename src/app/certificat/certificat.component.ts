import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-certificat',
  templateUrl: './certificat.component.html',
  styleUrls: ['./certificat.component.css']
})
export class CertificatComponent implements OnInit {

  certificats: any[] = [];
  loading = true;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const userId = sessionStorage.getItem("userId");

    if (!userId) {
      console.error("Aucun utilisateur connecté !");
      this.loading = false;
      return;
    }

    // 🔹 Nouvelle route qui filtre déjà côté backend
    this.http.get<any[]>(`http://localhost:8088/quiz-result/certificates/${userId}`)
      .subscribe({
        next: data => {
          this.certificats = data; // inutile de filtrer côté front
          this.loading = false;
        },
        error: err => {
          console.error("Erreur récupération certificats", err);
          this.loading = false;
        }
      });
  }

  downloadCert(resultId: number) {
    this.http.get(`http://localhost:8088/quiz-result/${resultId}/certificate`, {
      responseType: 'blob'
    }).subscribe(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `certificate-${resultId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }
}
