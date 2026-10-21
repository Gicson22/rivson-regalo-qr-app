import { Routes } from '@angular/router';
import { Admin } from './pages/admin/admin';
import { RegaloComponent } from './pages/regalo/regalo';

export const routes: Routes = [
  { path: 'admin', component: Admin},
  { path: 'regalo/:id', component: RegaloComponent },
  { path: '', redirectTo: 'admin', pathMatch: 'full' },
  { path: '**', redirectTo: 'admin' }
];