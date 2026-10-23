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

  audioFile: File | null = null;
  nombreArchivoAudio: string = '';

  // Arreglo temporal para los archivos de imagen seleccionados
  archivosFotosTemp: File[] = [];
  nombresArchivosFotos: string[] = [];

  nuevoRegalo: Regalo = {
    nombres: '',
    fechaAniversario: '',
    musicaUrl: '',
    fotos: [],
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

  onAudioSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.audioFile = file;
      this.nombreArchivoAudio = file.name;
    }
  }

  // Capturar múltiples fotos desde la PC o celular
  onFotosSelected(event: any) {
    const files: FileList = event.target.files;
    if (files) {
      for (let i = 0; i < files.length; i++) {
        this.archivosFotosTemp.push(files[i]);
        this.nombresArchivosFotos.push(files[i].name);
      }
      this.cdr.detectChanges();
    }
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

    try {
      // 1. Si seleccionaste audio, lo subimos a Cloudinary (indicando que es audio: true)
      if (this.audioFile) {
        console.log('--- SUBIENDO AUDIO A CLOUDINARY ---');
        this.nuevoRegalo.musicaUrl = await this.regaloService.subirArchivoCloudinary(this.audioFile, true);
        console.log('--- AUDIO SUBIDO CON ÉXITO --- URL:', this.nuevoRegalo.musicaUrl);
      }

      // 2. Si seleccionaste fotos locales, las subimos una por una a Cloudinary
      const urlsFotosSubidas: string[] = [];
      if (this.archivosFotosTemp.length > 0) {
        console.log('--- SUBIENDO FOTOS A CLOUDINARY ---');
        for (const fotoFile of this.archivosFotosTemp) {
          const urlFoto = await this.regaloService.subirArchivoCloudinary(fotoFile, false);
          urlsFotosSubidas.push(urlFoto);
        }
        console.log('--- FOTOS SUBIDAS CON ÉXITO ---', urlsFotosSubidas);
      }

      // Asignamos las URLs limpias al objeto final
      this.nuevoRegalo.fotos = urlsFotosSubidas;

      // 3. Preparamos el objeto para Firebase
      const regaloAEnviar = {
        ...this.nuevoRegalo,
        fotos: this.nuevoRegalo.fotos.filter(f => f.trim() !== '')
      };

      console.log('--- 2. ENVIANDO A FIREBASE ---', regaloAEnviar);
      const docRef = await this.regaloService.crearRegalo(regaloAEnviar);
      console.log('--- 3. RESPUESTA DE FIREBASE RECIBIDA --- ID:', docRef.id);

      const baseUrl = window.location.origin;
      this.regaloCreadoUrl = `${baseUrl}/regalo/${docRef.id}`;
      console.log('--- 4. URL ASIGNADA A LA VARIABLE ---', this.regaloCreadoUrl);

      // APAGAMOS EL CARGANDO Y FORZAMOS RENDERIZADO DEL BANNER DE QR
      this.cargando = false;
      this.cdr.detectChanges();

      // LIMPIAMOS EL FORMULARIO
      this.nuevoRegalo = {
        nombres: '',
        fechaAniversario: '',
        musicaUrl: '',
        fotos: [],
        dedicatoria: ''
      };
      this.audioFile = null;
      this.nombreArchivoAudio = '';
      this.archivosFotosTemp = [];
      this.nombresArchivosFotos = [];

      this.cdr.detectChanges();
      console.log('--- 5. CAMBIOS DETECTADOS Y VISTA ACTUALIZADA ---');

      // RECARGAMOS LA LISTA DE REGALOS
      this.cargarRegalos();

    } catch (err) {
      console.error('--- ERROR EN EL FLUJO ---', err);
      this.cargando = false;
      this.cdr.detectChanges();
      alert('Ocurrió un error al guardar o subir los archivos. Revisa la consola.');
    }
  }
}