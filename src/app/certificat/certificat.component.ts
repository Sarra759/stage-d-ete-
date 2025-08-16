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

    this.http.get<any[]>(`http://localhost:8088/quiz-result/certificates/${userId}`)
      .subscribe({
        next: data => {
          this.certificats = data;
          // Initialiser les champs utilisés dans le template
          this.certificats.forEach(cert => {
            cert.showPreview = false;  // Par défaut, pas d’aperçu
            cert.zoomLevel = 1;        // Zoom initial
            this.loadPreview(cert);    // Charger l’aperçu
          });
          this.loading = false;
        },
        error: err => {
          console.error("Erreur récupération certificats", err);
          this.loading = false;
        }
      });
  }

  // Téléchargement PDF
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

  // Charger l’aperçu directement
  loadPreview(cert: any) {
    const resultId = cert.id ?? cert.resultId;
    if (!resultId) {
      console.error("Pas d'ID trouvé dans le certificat", cert);
      return;
    }

    this.http.get(`http://localhost:8088/quiz-result/${resultId}/certificate/preview`, {
      responseType: 'blob'
    }).subscribe(blob => {
      cert.previewUrl = URL.createObjectURL(blob);
    });
  }

  // 👉 Méthode pour afficher/masquer l’aperçu
  togglePreview(cert: any) {
    cert.showPreview = !cert.showPreview;
  }

  // 👉 Méthode pour zoomer/dézoomer
  adjustZoom(cert: any, delta: number) {
    if (!cert.zoomLevel) cert.zoomLevel = 1;
    cert.zoomLevel = Math.max(0.5, cert.zoomLevel + delta); // min = 50%
  }

}
