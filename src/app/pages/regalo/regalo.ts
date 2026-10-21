import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { RegaloService } from '../../services/RegaloService';
import { Regalo } from '../../models/regalo.model';

@Component({
  selector: 'app-regalo',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './regalo.html',
  styleUrl: './regalo.scss'
})
export class RegaloComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private regaloService = inject(RegaloService);

  regalo: Regalo | null = null;
  cargando: boolean = true;
  error: boolean = false;

  ngOnInit() {
    // Captura el ID de la URL (/regalo/:id)
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.regaloService.obtenerPorId(id).subscribe({
        next: (data) => {
          this.regalo = data;
          this.cargando = false;
        },
        error: (err) => {
          console.error(err);
          this.error = true;
          this.cargando = false;
        }
      });
    } else {
      this.error = true;
      this.cargando = false;
    }
  }
}