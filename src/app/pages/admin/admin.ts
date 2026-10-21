import { Component, inject, ChangeDetectorRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { QRCodeComponent } from 'angularx-qrcode';
import { RegaloService } from '../../services/RegaloService';
import { Regalo } from '../../models/regalo.model';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, QRCodeComponent],
  templateUrl: './admin.html',
  styleUrl: './admin.scss'
})
export class Admin implements OnInit {
  private regaloService = inject(RegaloService);
  private cdr = inject(ChangeDetectorRef);

  nuevoRegalo: Regalo = {
    nombres: '',
    fechaAniversario: '',
    musicaUrl: '',
    fotos: [''],
    dedicatoria: ''
  };

  regalos: Regalo[] = [];
  regaloCreadoUrl: string = '';
  cargando: boolean = false;

  ngOnInit() {
    setTimeout(() => {
      this.cargarRegalos();
    }, 100);
  }

  cargarRegalos() {
    this.regaloService.obtenerTodos().subscribe({
      next: (data) => {
        this.regalos = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar la lista:', err)
    });
  }

  agregarFotoField() {
    this.nuevoRegalo.fotos.push('');
  }

  eliminarFotoField(index: number) {
    this.nuevoRegalo.fotos.splice(index, 1);
  }

  trackByIndex(index: number): number {
    return index;
  }

  async guardar() {
    console.log('--- 1. INICIO DE GUARDADO ---');
    if (this.cargando) return;

    if (!this.nuevoRegalo.nombres || !this.nuevoRegalo.dedicatoria) {
      alert('Por favor completa al menos los nombres y la dedicatoria, mano.');
      return;
    }

    this.cargando = true;
    this.cdr.detectChanges();

    const regaloAEnviar = {
      ...this.nuevoRegalo,
      fotos: this.nuevoRegalo.fotos.filter(f => f.trim() !== '')
    };

    try {
      console.log('--- 2. ENVIANDO A FIREBASE ---');
      const docRef = await this.regaloService.crearRegalo(regaloAEnviar);
      console.log('--- 3. RESPUESTA DE FIREBASE RECIBIDA --- ID:', docRef.id);

      const baseUrl = window.location.origin;
      this.regaloCreadoUrl = `${baseUrl}/regalo/${docRef.id}`;
      console.log('--- 4. URL ASIGNADA A LA VARIABLE ---', this.regaloCreadoUrl);

      // Limpiamos el formulario
      this.nuevoRegalo = {
        nombres: '',
        fechaAniversario: '',
        musicaUrl: '',
        fotos: [''],
        dedicatoria: ''
      };
      
      this.cargando = false;

      // Forzamos a Angular a repintar la pantalla inmediatamente
      this.cdr.detectChanges();
      console.log('--- 5. CAMBIOS DETECTADOS Y VISTA ACTUALIZADA ---');

      this.cargarRegalos();

    } catch (err) {
      console.error('--- ERROR EN EL FLUJO ---', err);
      this.cargando = false;
      this.cdr.detectChanges();
      alert('Ocurrió un error al guardar en Firebase. Revisa la consola.');
    }
  }
}