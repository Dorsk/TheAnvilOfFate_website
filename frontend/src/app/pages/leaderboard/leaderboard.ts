import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { BOARDS, Board, LeaderboardRow, LeaderboardService, PERIODS, Period } from '../../data/leaderboard';
import { I18n, NumPipe, TPipe } from '../../i18n/i18n';

interface State { kind: 'loading' | 'error' | 'ready'; rows: LeaderboardRow[]; }

/** Classements en ligne, lus sur le service du dossier backend/. */
@Component({
  selector: 'aof-leaderboard',
  imports: [TPipe, NumPipe, RouterLink],
  styles: `
    .choices { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
    .choices button { padding: 8px 16px; border: 1px solid var(--rule); border-radius: 999px; background: var(--hull); color: var(--ink-dim); font: inherit; cursor: pointer; }
    .choices button[aria-pressed='true'] { border-color: var(--ember); color: var(--ink); }
    .table { overflow-x: auto; margin: 20px 0; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 12px 10px; border-bottom: 1px solid var(--rule); text-align: left; }
    th { color: var(--ink-dim); font-weight: 500; }
    td.player { overflow-wrap: anywhere; }
    .number { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
    tr.podium td:first-child { color: var(--ember); font-weight: 700; }
  `,
  template: `
    <header class="wrap page-head">
      <p class="eyebrow">The Anvil of Fate</p>
      <h1 class="page-title">{{ 'leaderboard.title' | t }}</h1>
      <p class="lede">{{ 'leaderboard.lede' | t }}</p>
    </header>
    <div class="wrap">
      <div class="choices" role="group" [attr.aria-label]="'leaderboard.period' | t">
        @for (p of periods; track p) {
          <button type="button" [attr.aria-pressed]="p === period()" (click)="period.set(p)">{{ periodKeys[p] | t }}</button>
        }
      </div>
      <div class="choices" role="group" [attr.aria-label]="'leaderboard.board' | t">
        @for (b of boards; track b) {
          <button type="button" [attr.aria-pressed]="b === board()" (click)="board.set(b)">{{ boardKeys[b] | t }}</button>
        }
      </div>
      <p class="muted">{{ ruleKeys[board()] | t }}</p>

      <div aria-live="polite">
        @let current = state();
        @if (current.kind === 'loading') { <p class="muted">{{ 'common.loading' | t }}</p> }
        @else if (current.kind === 'error') { <p class="muted">{{ 'leaderboard.offline' | t }}</p> }
        @else if (current.rows.length === 0) { <p class="muted">{{ 'leaderboard.empty' | t }}</p> }
        @else {
          <div class="table">
            <table>
              <thead>
                <tr>
                  <th scope="col">{{ 'leaderboard.rank' | t }}</th>
                  <th scope="col">{{ 'leaderboard.player' | t }}</th>
                  @switch (board()) {
                    @case ('planets') { <th scope="col" class="number">{{ 'leaderboard.planets' | t }}</th> }
                    @case ('kills') { <th scope="col" class="number">{{ 'leaderboard.kills' | t }}</th> }
                    @case ('gold') { <th scope="col" class="number">{{ 'leaderboard.gold' | t }}</th> }
                    @case ('champions') {
                      <th scope="col" class="number">{{ 'leaderboard.bestPlanet' | t }}</th>
                      <th scope="col" class="number">{{ 'leaderboard.champions' | t }}</th>
                    }
                  }
                  <th scope="col" class="number">{{ 'leaderboard.time' | t }}</th>
                </tr>
              </thead>
              <tbody>
                @for (row of current.rows; track row.rank) {
                  <tr [class.podium]="row.rank <= 3">
                    <td>{{ row.rank }}</td>
                    <td class="player">{{ row.pseudo }}</td>
                    @switch (board()) {
                      @case ('planets') { <td class="number">{{ row.planets | num }}</td> }
                      @case ('kills') { <td class="number">{{ row.kills | num }}</td> }
                      @case ('gold') { <td class="number">{{ row.gold | num }}</td> }
                      @case ('champions') {
                        <td class="number">{{ row.bestPlanet | num }}</td>
                        <td class="number">{{ row.characters.length }}</td>
                      }
                    }
                    <td class="number">{{ time(row.seconds) }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
      <p class="muted">{{ 'leaderboard.utc' | t }} <a [routerLink]="['/', i18n.lang(), 'privacy']">{{ 'privacy.title' | t }}</a></p>
    </div>`,
})
export class LeaderboardPage {
  protected readonly i18n = inject(I18n);
  private readonly service = inject(LeaderboardService);
  protected readonly boards = BOARDS;
  protected readonly periods = PERIODS;
  protected readonly board = signal<Board>('planets');
  protected readonly period = signal<Period>('week');

  protected readonly periodKeys = { day: 'leaderboard.day', week: 'leaderboard.week', month: 'leaderboard.month', all: 'leaderboard.all' } as const;
  protected readonly boardKeys = { planets: 'leaderboard.planets', kills: 'leaderboard.kills', champions: 'leaderboard.champions', gold: 'leaderboard.gold' } as const;
  protected readonly ruleKeys = { planets: 'leaderboard.planetsRule', kills: 'leaderboard.killsRule', champions: 'leaderboard.championsRule', gold: 'leaderboard.goldRule' } as const;

  private readonly choice = computed(() => ({ board: this.board(), period: this.period() }));
  protected readonly state = toSignal(
    toObservable(this.choice).pipe(
      switchMap(({ board, period }) =>
        this.service.read(board, period).pipe(
          map((page): State => ({ kind: 'ready', rows: page.rows })),
          catchError(() => of<State>({ kind: 'error', rows: [] })),
          startWith<State>({ kind: 'loading', rows: [] }),
        ),
      ),
    ),
    { initialValue: { kind: 'loading', rows: [] } as State },
  );

  protected time(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    return `${this.i18n.num(Math.floor(minutes / 60))} h ${String(minutes % 60).padStart(2, '0')}`;
  }
}
