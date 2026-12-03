import { Routes } from '@angular/router';
import { MsalGuard } from '@azure/msal-angular';
import { LoginComponent } from './pages/login/login.component';
import { ShellComponent } from './layout/shell/shell.component';
import { ProductosComponent } from './pages/productos/productos.component';
import { CarritoComponent } from './pages/carrito/carrito.component';
import { StreamingComponent } from './pages/streaming/streaming.component';
import { environment } from '../environments/environment';

export const routes: Routes = [
  { path: '', component: LoginComponent },
  {
    path: 'app',
    component: ShellComponent,
    canActivate: [MsalGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'productos', component: ProductosComponent },
      { path: 'carrito', component: CarritoComponent },
      { path: 'cuenta', loadComponent: () => import('./pages/cuenta/cuenta.component').then(m => m.CuentaComponent) },
      { path: 'streaming', component: StreamingComponent, canMatch: [() => environment.kafkaEnabled] }
    ]
  },
  { path: 'dashboard', redirectTo: 'app/dashboard' },
  { path: '**', redirectTo: '' }
];
