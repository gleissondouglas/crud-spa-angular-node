import { Routes } from '@angular/router';
import { RotaBusLandingComponent } from './pages/rotabus-landing/rotabus-landing.component';
import { ProductListComponent } from './pages/product-list/product-list.component';
import { ProductFormComponent } from './pages/product-form/product-form.component';

export const routes: Routes = [
  {
    path: '',
    component: RotaBusLandingComponent,
    title: 'RotaBus — Mobilidade Urbana no Ritmo do Seu Tempo',
  },
  {
    path: 'produtos',
    component: ProductListComponent,
    title: 'Produtos — Template Base',
  },
  {
    path: 'produtos/novo',
    component: ProductFormComponent,
    title: 'Novo Produto',
  },
  {
    path: 'produtos/:id/editar',
    component: ProductFormComponent,
    title: 'Editar Produto',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
