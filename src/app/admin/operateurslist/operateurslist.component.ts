// operateurslist.component.ts
import { Component, OnInit } from '@angular/core';
import { UserService, UserInfoDTO } from '../../services/user-service.service';

// ➜ type d'affichage : on enlève active/lastSeen et on ajoute les tableaux à afficher
type OperatorRow = Omit<UserInfoDTO, 'active' | 'lastSeen'> & {
  departments: string[];
  categories: string[];
  lignes: string[];
  plainPassword?: string | null;
};

@Component({
  selector: 'app-operateurslist',
  templateUrl: './operateurslist.component.html',
  styleUrls: ['./operateurslist.component.css']
})
export class OperateurslistComponent implements OnInit {
  loading = false;
  error = '';
  operators: OperatorRow[] = [];
  displayedColumns: string[] = [
    'avatar', 'name', 'email', 'password', 'departments', 'categories', 'lignes', 'actions'
  ];
  // (optionnel) filtres
  departmentId: number | null = null;
  categoryId: number | null = null;
  lineIds: number[] = [];

  constructor(private userSvc: UserService) {}

  ngOnInit(): void {
    this.load();
  }

  // ---------- helpers ----------
  private normalize(u: any): OperatorRow {
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      role: typeof u.role === 'string' ? u.role : (u.role?.name ?? ''),
      imageBase64: u.imageBase64 ?? '',
      plainPassword: u.plainPassword ?? null,

      // accepte soit un tableau de strings, soit des objets {name}/{nom}
      departments: Array.isArray(u.departments)
        ? u.departments.map((d: any) => d?.name ?? d)
        : [],

      categories: Array.isArray(u.categories)
        ? u.categories.map((c: any) => c?.name ?? c)
        : [],

      lignes: Array.isArray(u.lignes)
        ? u.lignes.map((l: any) => l?.nom ?? l)
        : Array.isArray(u.lines)
          ? u.lines.map((l: any) => l?.nom ?? l)
          : []
    };
  }

  private toErrorString(err: any): string {
    if (!err) return 'Une erreur est survenue.';
    if (typeof err === 'string') return err;
    const data = err.error;
    if (typeof data === 'string') return data;
    if (data?.message) return String(data.message);
    if (err.message) return String(err.message);
    try { return JSON.stringify(data ?? err); } catch { return 'Erreur inconnue.'; }
  }

  // ---------- data ----------
  load(): void {
    this.loading = true;
    this.error = '';

    this.userSvc.getOperateurs().subscribe({
      next: (data) => {
        const arr = Array.isArray(data) ? data : [];
        this.operators = arr.map(u => this.normalize(u));
        this.loading = false;
      },
      error: (e) => {
        // 404 => pas d'opérateurs, pas d'alerte rouge
        if (e?.status === 404) {
          this.operators = [];
          this.error = '';
        } else {
          this.error = this.toErrorString(e);
        }
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    this.loading = true;
    this.error = '';

    this.userSvc.getOperateursFiltrés(
      this.departmentId,
      this.categoryId,
      this.lineIds.length ? this.lineIds : null,
      'Operateur'
    ).subscribe({
      next: (data) => {
        const arr = Array.isArray(data) ? data : [];
        this.operators = arr.map(u => this.normalize(u));
        this.loading = false;
      },
      error: (e) => {
        if (e?.status === 404) {
          this.operators = [];
          this.error = '';
        } else {
          this.error = this.toErrorString(e);
        }
        this.loading = false;
      }
    });
  }

  imgSrc(u: OperatorRow): string {
    const b = (u.imageBase64 || '').trim();
    return b ? (b.startsWith('data:image') ? b : 'data:image/png;base64,' + b)
      : 'assets/img/user.png';
  }

  onImgError(e: Event) {
    const img = e.target as HTMLImageElement | null;
    if (img) img.src = 'assets/img/default-avatar.png';
  }
// set des lignes dont le mot de passe est visible
  private revealed = new Set<number>();

  isRevealed(id: number) {
    return this.revealed.has(id);
  }
  toggleReveal(id: number) {
    this.isRevealed(id) ? this.revealed.delete(id) : this.revealed.add(id);
  }

// renvoie des points selon la longueur (au moins 6)
  mask(pw?: string | null) {
    if (!pw) return '—';
    return '•'.repeat(Math.max(6, pw.length));
  }

  trackById = (_: number, u: OperatorRow) => u.id;
}
