import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

// Importaciones de Firebase para Angular
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getFirestore, provideFirestore } from '@angular/fire/firestore';
import { getStorage, provideStorage } from '@angular/fire/storage'; // <--- 1. Importa esto

// Tus credenciales de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyB-6oCsUTLeOKKkiIugTO3zrRSAtJ8YFgA",
  authDomain: "rivson-regalo-qr.firebaseapp.com",
  projectId: "rivson-regalo-qr",
  storageBucket: "rivson-regalo-qr.appspot.com",
  messagingSenderId: "739023840458",
  appId: "1:739023840458:web:7482b078ff8c85c3534033"
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    // Inicialización global de Firebase, Firestore y Storage en tu app
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    provideFirestore(() => getFirestore()),
    provideStorage(() => getStorage()) // <--- 2. Agrégalo aquí en los providers
  ]
};