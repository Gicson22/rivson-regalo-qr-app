import { ChangeDetectorRef, Component, inject, OnInit, ViewChild, ElementRef, OnDestroy, NgZone } from '@angular/core';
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
export class RegaloComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private regaloService = inject(RegaloService);
  private cdr = inject(ChangeDetectorRef);
  private ngZone = inject(NgZone);

  @ViewChild('audioPlayer') audioPlayer!: ElementRef<HTMLAudioElement>;

  regalo: Regalo | null = null;
  cargando: boolean = true;
  error: boolean = false;
  
  reproduciendoAudio: boolean = false;
  pasoActual: number = 1;

  indiceSlideActual: number = 0;
  claseAnimacionActual: string = 'ppt-zoom-dramatico';
  private intervaloSlider: any;

  private efectosPowerPoint = [
    'ppt-zoom-dramatico',
    'ppt-deslizamiento-derecha',
    'ppt-deslizamiento-izquierda',
    'ppt-caida-desde-arriba',
    'ppt-rebote-elastico',
    'ppt-giro-3d',
    'ppt-desenfoque-fade',
    'ppt-persiana-vertical',
    'ppt-escala-desde-centro',
    'ppt-barrido-diagonal'
  ];

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.regaloService.obtenerPorId(id).subscribe({
        next: (data) => {
          if (data) {
            this.regalo = data;
            this.iniciarSliderAutomatico();
          } else {
            this.error = true;
          }
          this.cargando = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error al obtener el regalo:', err);
          this.error = true;
          this.cargando = false;
          this.cdr.detectChanges();
        }
      });
    } else {
      this.error = true;
      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  ngOnDestroy() {
    this.detenerSliderAutomatico();
  }

  // Activamos el slider automático de inmediato para que esté listo al llegar al paso 3
  iniciarSliderAutomatico() {
    if (this.regalo?.fotos && this.regalo.fotos.length > 1) {
      this.detenerSliderAutomatico();
      this.ngZone.runOutsideAngular(() => {
        this.intervaloSlider = setInterval(() => {
          this.ngZone.run(() => {
            // Evaluamos directamente si hay fotos, sin bloquearnos estrictamente solo en el paso 3 si el usuario navega
            if (this.regalo?.fotos && this.pasoActual === 3) {
              this.cambiarSlide(1);
            }
          });
        }, 6000); // Cada 7 segundos exactos
      });
    }
  }

  detenerSliderAutomatico() {
    if (this.intervaloSlider) {
      clearInterval(this.intervaloSlider);
      this.intervaloSlider = null;
    }
  }

  cambiarSlide(direccion: number) {
    if (!this.regalo?.fotos) return;
    const total = this.regalo.fotos.length;
    this.indiceSlideActual = (this.indiceSlideActual + direccion + total) % total;
    
    // Seleccionar aleatoriamente un efecto PowerPoint diferente en cada cambio
    const efectoAleatorio = this.efectosPowerPoint[Math.floor(Math.random() * this.efectosPowerPoint.length)];
    this.claseAnimacionActual = efectoAleatorio;

    this.cdr.detectChanges();
  }

  seleccionarSlide(index: number) {
    this.indiceSlideActual = index;
    this.claseAnimacionActual = this.efectosPowerPoint[index % this.efectosPowerPoint.length];
    this.cdr.detectChanges();
  }

  togglePlayAudio() {
    const audio = this.audioPlayer.nativeElement;
    if (this.reproduciendoAudio) {
      audio.pause();
      this.reproduciendoAudio = false;
    } else {
      audio.play().then(() => {
        this.reproduciendoAudio = true;
      }).catch(e => console.log("Audio bloqueado", e));
    }
    this.cdr.detectChanges();
  }

  iniciarAudioSiNoEstaSonando() {
    if (!this.reproduciendoAudio && this.audioPlayer?.nativeElement) {
      this.audioPlayer.nativeElement.play().then(() => {
        this.reproduciendoAudio = true;
        this.cdr.detectChanges();
      }).catch(e => console.log("Autoplay bloqueado", e));
    }
  }

  revelarDedicatoria() {
    this.pasoActual = 2;
    this.iniciarAudioSiNoEstaSonando();
    this.crearLluviaCorazones();
    this.cdr.detectChanges();

    setTimeout(() => {
      document.getElementById('tarjeta-dedicatoria')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }

  revelarGaleria() {
    this.pasoActual = 3;
    this.cdr.detectChanges();

    setTimeout(() => {
      document.getElementById('tarjeta-galeria')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 150);
  }

  crearLluviaCorazones() {
    const totalCorazones = 50;
    for (let i = 0; i < totalCorazones; i++) {
      const corazon = document.createElement('div');
      corazon.innerHTML = '❤️';
      corazon.classList.add('corazon-caendo');
      corazon.style.left = Math.random() * 100 + 'vw';
      corazon.style.animationDuration = (Math.random() * 2 + 1.5) + 's';
      corazon.style.animationDelay = (Math.random() * 0.5) + 's';
      corazon.style.fontSize = (Math.random() * 1.8 + 1) + 'rem';
      
      document.body.appendChild(corazon);
      setTimeout(() => corazon.remove(), 4000);
    }
  }

  esVideo(url: string): boolean {
    if (!url) return false;
    const extensionesVideo = ['.mp4', '.mov', '.webm', 'video'];
    return extensionesVideo.some(ext => url.includes(ext));
  }
}