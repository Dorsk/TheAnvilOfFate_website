import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { LEADERBOARD_ENABLED } from './data/leaderboard';
import { I18n, isLang } from './i18n/i18n';

/** Le premier segment d'URL fixe la langue ; une langue inconnue renvoie vers la langue préférée. */
const langGuard: CanActivateFn = route => {
  const i18n = inject(I18n);
  const lang = route.paramMap.get('lang');
  if (isLang(lang)) {
    i18n.set(lang);
    return true;
  }
  return inject(Router).createUrlTree(['/', i18n.preferred()]);
};

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: () => inject(I18n).preferred() },
  {
    path: ':lang',
    canActivate: [langGuard],
    children: [
      { path: '', loadComponent: () => import('./pages/home/home').then(m => m.HomePage) },
      { path: 'game', loadComponent: () => import('./pages/game/game').then(m => m.GamePage) },
      { path: 'characters', loadComponent: () => import('./pages/characters/characters').then(m => m.CharactersPage) },
      { path: 'weapons', loadComponent: () => import('./pages/weapons/weapons').then(m => m.WeaponsPage) },
      { path: 'forge', loadComponent: () => import('./pages/forge/forge').then(m => m.ForgePage) },
      { path: 'territories', loadComponent: () => import('./pages/territories/territories').then(m => m.TerritoriesPage) },
      // Ancienne page, désormais présentée au bas de Médias.
      { path: 'galaxy', redirectTo: 'media' },
      { path: 'journal', loadComponent: () => import('./pages/journal/journal').then(m => m.JournalPage) },
      { path: 'roadmap', loadComponent: () => import('./pages/roadmap/roadmap').then(m => m.RoadmapPage) },
      { path: 'media', loadComponent: () => import('./pages/media/media').then(m => m.MediaPage) },
      { path: 'leaderboard', canMatch: [() => LEADERBOARD_ENABLED], loadComponent: () => import('./pages/leaderboard/leaderboard').then(m => m.LeaderboardPage) },
      { path: 'privacy', canMatch: [() => LEADERBOARD_ENABLED], loadComponent: () => import('./pages/privacy/privacy').then(m => m.PrivacyPage) },
      { path: 'credits', loadComponent: () => import('./pages/credits/credits').then(m => m.CreditsPage) },
      { path: '**', loadComponent: () => import('./pages/not-found/not-found').then(m => m.NotFoundPage) },
    ],
  },
];
