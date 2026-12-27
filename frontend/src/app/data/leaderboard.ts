import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, timeout } from 'rxjs';

// Remplacé par « false » dans la version publiée : l'adresse locale n'y figure pas.
declare const ngDevMode: unknown;

/**
 * Adresse du service de classement (dossier backend/).
 * Version publiée : vide tant que le service n'est pas hébergé, la page annonce alors l'ouverture prochaine.
 */
export const SERVICE_URL: string = typeof ngDevMode === 'undefined' || ngDevMode ? 'http://localhost:8080' : '';
export const LEADERBOARD_ENABLED = SERVICE_URL !== '';

export const BOARDS = ['planets', 'kills', 'champions', 'gold'] as const;
export const PERIODS = ['day', 'week', 'month', 'all'] as const;
export type Board = (typeof BOARDS)[number];
export type Period = (typeof PERIODS)[number];

export interface LeaderboardRow {
  rank: number;
  pseudo: string;
  planets: number;
  kills: number;
  gold: number;
  seconds: number;
  bestPlanet: number;
  characters: string[];
}
export interface LeaderboardPageData { rows: LeaderboardRow[]; }

@Injectable({ providedIn: 'root' })
export class LeaderboardService {
  private readonly http = inject(HttpClient);

  read(board: Board, period: Period): Observable<LeaderboardPageData> {
    return this.http
      .get<LeaderboardPageData>(`${SERVICE_URL}/v1/leaderboards`, { params: { board, period } })
      .pipe(timeout(10_000));
  }
}
