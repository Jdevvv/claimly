import { inject } from '@angular/core';
import type { Routes } from '@angular/router';
import { requireRole } from './core/role.guard';
import { UserSession } from './core/user-session';

const redirectToHome = () =>
  inject(UserSession).user().role === 'manager' ? '/manager' : '/contracts';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: redirectToHome },
  {
    path: 'contracts',
    title: 'Mes contrats | Claimly',
    canActivate: [requireRole('customer')],
    loadComponent: () => import('./contracts/contracts-page').then((m) => m.ContractsPage),
  },
  {
    path: 'claims',
    title: 'Mes sinistres | Claimly',
    canActivate: [requireRole('customer')],
    loadComponent: () => import('./claims/claims-page').then((m) => m.ClaimsPage),
  },
  {
    path: 'claims/new',
    title: 'Déclarer un sinistre | Claimly',
    canActivate: [requireRole('customer')],
    loadComponent: () => import('./claims/claim-form-page').then((m) => m.ClaimFormPage),
  },
  {
    path: 'manager',
    title: 'Gestion des sinistres | Claimly',
    canActivate: [requireRole('manager')],
    loadComponent: () => import('./manager/manager-page').then((m) => m.ManagerPage),
  },
  // Angular only follows one redirect, so pointing this to '' would show a blank page
  { path: '**', redirectTo: redirectToHome },
];
