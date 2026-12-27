import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { LEADERBOARD_ENABLED, BOARDS, Board, LeaderboardRow, LeaderboardService, PERIODS, Period } from '../../data/leaderboard';
import { I18n, TPipe } from '../../i18n/i18n';

interface State { kind: 'loading' | 'error' | 'ready' | 'soon'; rows: LeaderboardRow[]; }

type Unit = 'leaderboard.planetOne' | 'leaderboard.planetMany' | 'leaderboard.killOne' | 'leaderboard.killMany' | 'leaderboard.championOne' | 'leaderboard.championMany';

/** Hall of Fame : les mêmes tableaux que dans le jeu, lus sur le service du dossier backend/. */
@Component({
  selector: 'aof-leaderboard',
  imports: [TPipe, RouterLink],
  styles: `
    :host { --gold: #f5cf7a; --gold-dim: #a8905f; --serif: "Cinzel", "Trajan Pro", Georgia, serif; display: block; }
    header { padding: 48px 20px 8px; text-align: center; }
    h1 { margin: 0; color: var(--gold); font: 700 clamp(34px, 7vw, 62px)/1.1 var(--serif); }
    .lede { margin: 14px auto 0; }
    .rule { display: flex; align-items: center; gap: 12px; max-width: 420px; margin: 12px auto 0; color: var(--gold); }
    .rule::before, .rule::after { content: ''; flex: 1; height: 1px; background: linear-gradient(90deg, transparent, var(--gold)); }
    .rule::after { transform: scaleX(-1); }
    .tabs { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px 28px; margin-top: 20px; }
    .tabs button { padding: 8px 10px; border: 0; border-bottom: 2px solid transparent; background: none; color: var(--gold-dim); font: 600 19px var(--serif); letter-spacing: .04em; text-transform: uppercase; cursor: pointer; }
    .tabs.boards button { font-size: 16px; font-weight: 400; }
    .tabs button:hover { color: var(--ink); }
    .tabs button[aria-pressed='true'] { border-color: var(--gold); color: var(--gold); }
    .tabs button:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
    .board { max-width: 980px; min-height: 300px; margin: 18px auto; }
    .state { padding: 80px 0; color: var(--gold-dim); font-size: 19px; font-style: italic; text-align: center; }
    .hint { text-align: center; }
    table { width: 100%; border-collapse: collapse; font-family: var(--serif); }
    tbody tr { --tone: var(--gold-dim); border-bottom: 1px solid #f5cf7a2b; }
    tbody tr.top1 { --tone: var(--gold); }
    tbody tr.top2 { --tone: #dfe3e8; }
    tbody tr.top3 { --tone: #c98048; }
    td { padding: 10px 8px; }
    .rank { width: 56px; color: var(--tone); font-size: 21px; font-weight: 700; text-align: center; }
    .top1 .rank, .top2 .rank, .top3 .rank { font-size: 27px; }
    .player { display: flex; align-items: center; gap: 14px; font-size: 20px; overflow-wrap: anywhere; }
    .initial { flex: none; width: 40px; height: 40px; border: 1px solid var(--tone); border-radius: 50%; background: #120d08; color: var(--tone); font-weight: 700; line-height: 38px; text-align: center; }
    .score { color: var(--tone); font-size: 19px; font-weight: 700; text-align: right; }
    .time { width: 130px; color: var(--gold-dim); text-align: right; white-space: nowrap; }
    .hidden-head { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    @media (max-width: 640px) {
      .tabs { gap: 2px 8px; }
      .tabs button { font-size: 15px; }
      .tabs.boards button { font-size: 14px; }
      td { padding: 9px 4px; }
      .rank { width: 34px; }
      .initial { display: none; }
      .player, .score { font-size: 16px; }
      .time { width: auto; font-size: 13px; }
    }
  `,
  template: `
    <header class="wrap">
      <h1>{{ 'leaderboard.title' | t }}</h1>
      <div class="rule" aria-hidden="true">◆</div>
      <p class="lede">{{ 'leaderboard.lede' | t }}</p>
    </header>
    <div class="wrap">
      <div class="tabs" role="group" [attr.aria-label]="'leaderboard.period' | t">
        @for (p of periods; track p) {
          <button type="button" [attr.aria-pressed]="p === period()" (click)="period.set(p)">{{ periodKeys[p] | t }}</button>
        }
      </div>
      <div class="tabs boards" role="group" [attr.aria-label]="'leaderboard.board' | t">
        @for (b of boards; track b) {
          <button type="button" [attr.aria-pressed]="b === board()" (click)="board.set(b)">{{ boardKeys[b] | t }}</button>
        }
      </div>

      <div class="board" aria-live="polite">
        @let current = state();
        @if (current.kind === 'loading') { <p class="state">{{ 'common.loading' | t }}</p> }
        @else if (current.kind === 'soon') { <p class="state">{{ 'leaderboard.soon' | t }}</p> }
        @else if (current.kind === 'error') { <p class="state">{{ 'leaderboard.offline' | t }}</p> }
        @else if (current.rows.length === 0) { <p class="state">{{ 'leaderboard.empty' | t }}</p> }
        @else {
          <table>
            <thead class="hidden-head">
              <tr>
                <th scope="col">{{ 'leaderboard.rank' | t }}</th>
                <th scope="col">{{ 'leaderboard.player' | t }}</th>
                <th scope="col">{{ boardKeys[board()] | t }}</th>
                <th scope="col">{{ 'leaderboard.time' | t }}</th>
              </tr>
            </thead>
            <tbody>
              @for (row of current.rows; track row.rank) {
                <tr [class]="'top' + row.rank">
                  <td class="rank">{{ row.rank }}</td>
                  <td><div class="player"><span class="initial" aria-hidden="true">{{ initial(row.pseudo) }}</span>{{ row.pseudo }}</div></td>
                  <td class="score">{{ score(row) }}</td>
                  <td class="time">{{ time(row.seconds) }}</td>
                </tr>
              }
            </tbody>
          </table>
        }
      </div>
      <p class="muted hint">{{ ruleKeys[board()] | t }}<br>{{ 'leaderboard.utc' | t }} <a [routerLink]="['/', i18n.lang(), 'privacy']">{{ 'privacy.title' | t }}</a></p>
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
      switchMap(({ board, period }) => !LEADERBOARD_ENABLED ? of<State>({ kind: 'soon', rows: [] }) :
        this.service.read(board, period).pipe(
          map((page): State => ({ kind: 'ready', rows: page.rows })),
          catchError(() => of<State>({ kind: 'error', rows: [] })),
          startWith<State>({ kind: 'loading', rows: [] }),
        ),
      ),
    ),
    { initialValue: { kind: 'loading', rows: [] } as State },
  );

  /** Résultat de la ligne, avec son unité, comme dans le jeu. */
  protected score(row: LeaderboardRow): string {
    const unit = (count: number, one: Unit, many: Unit) => `${this.i18n.num(count)} ${this.i18n.t(count === 1 ? one : many)}`;
    switch (this.board()) {
      case 'planets': return unit(row.planets, 'leaderboard.planetOne', 'leaderboard.planetMany');
      case 'kills': return unit(row.kills, 'leaderboard.killOne', 'leaderboard.killMany');
      case 'gold': return `${this.i18n.num(row.gold)} ${this.i18n.t('leaderboard.goldUnit')}`;
      case 'champions': return `${this.i18n.t('leaderboard.planetNumber')} ${this.i18n.num(row.bestPlanet)} · `
        + unit(row.characters.length, 'leaderboard.championOne', 'leaderboard.championMany');
    }
  }

  protected initial(pseudo: string): string {
    return (Array.from(pseudo)[0] ?? '').toUpperCase();
  }

  protected time(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    return `${this.i18n.num(Math.floor(minutes / 60))} h ${String(minutes % 60).padStart(2, '0')}`;
  }
}
