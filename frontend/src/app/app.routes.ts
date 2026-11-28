import { Routes } from '@angular/router';
import { RotaBusLandingComponent } from './pages/rotabus-landing/rotabus-landing.component';

export const routes: Routes = [
  {
    path: '',
    component: RotaBusLandingComponent,
    title: 'RotaBus — Mobilidade Urbana no Ritmo do Seu Tempo',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
