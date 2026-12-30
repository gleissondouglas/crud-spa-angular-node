import { Routes } from '@angular/router';
import { RotaBusLandingComponent } from './pages/rotabus-landing/rotabus-landing.component';

export const routes: Routes = [
  {
    path: '',
    component: RotaBusLandingComponent,
    title: 'RotaBus — Ônibus e trajetos em Uberaba',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
