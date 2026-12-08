import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './guards/auth.guard';
import { LoginPageComponent } from './pages/login-page.component';
import { MoviesPageComponent } from './pages/movies-page.component';

export const routes: Routes = [
  { path: 'login', component: LoginPageComponent, canActivate: [guestGuard], title: 'Přihlášení' },
  { path: 'movies', component: MoviesPageComponent, canActivate: [authGuard], title: 'Filmy' },
  { path: '', pathMatch: 'full', redirectTo: 'movies' },
  { path: '**', redirectTo: 'movies' },
];
