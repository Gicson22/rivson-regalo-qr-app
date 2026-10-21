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
}