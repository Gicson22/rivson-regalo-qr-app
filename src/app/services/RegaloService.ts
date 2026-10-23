import { Injectable, inject, EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { Firestore, collection, addDoc, doc, getDoc, getDocs } from '@angular/fire/firestore';
import { from, map, Observable } from 'rxjs';
import { Regalo } from '../models/regalo.model';

@Injectable({
  providedIn: 'root'
})
export class RegaloService {
  private firestore = inject(Firestore);
  private injector = inject(EnvironmentInjector);
  private coleccionPath = 'regalos';

  // Credenciales de Cloudinary
  private cloudName = 'hac9neg3';
  private uploadPreset = 'regalos_preset';

  obtenerTodos(): Observable<Regalo[]> {
    return runInInjectionContext(this.injector, () => {
      const refCol = collection(this.firestore, this.coleccionPath);
      return from(getDocs(refCol)).pipe(
        map(snapshot => {
          return snapshot.docs.map(docSnap => ({
            id: docSnap.id,
            ...docSnap.data()
          } as Regalo));
        })
      );
    });
  }

  obtenerPorId(id: string): Observable<Regalo> {
    return runInInjectionContext(this.injector, () => {
      const docRef = doc(this.firestore, `${this.coleccionPath}/${id}`);
      return from(getDoc(docRef)).pipe(
        map(docSnap => {
          if (docSnap.exists()) {
            return { id: docSnap.id, ...docSnap.data() } as Regalo;
          } else {
            throw new Error('Regalo no encontrado');
          }
        })
      );
    });
  }

  async crearRegalo(regalo: Regalo) {
    return await runInInjectionContext(this.injector, async () => {
      const refCol = collection(this.firestore, this.coleccionPath);
      return await addDoc(refCol, regalo);
    });
  }

  // Método para subir audio o imágenes a Cloudinary de forma gratuita
  async subirArchivoCloudinary(file: File, esAudio: boolean = false): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', this.uploadPreset);
    
    // Si es audio, usamos 'video'; si es foto, dejamos que Cloudinary lo procese por defecto
    if (esAudio) {
      formData.append('resource_type', 'video');
    }

    const response = await fetch(`https://api.cloudinary.com/v1_1/${this.cloudName}/upload`, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      throw new Error('Error al subir el archivo multimedia a Cloudinary');
    }

    const data = await response.json();
    return data.secure_url; // Retorna la URL directa y pública lista para usar
  }
  
}