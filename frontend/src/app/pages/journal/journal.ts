import { Component, ViewEncapsulation, inject } from '@angular/core';
import { I18n, TPipe } from '../../i18n/i18n';
import { GameDataService } from '../../data/game-data';

@Component({
  selector: 'aof-journal',
  imports: [TPipe],
  // Le contenu vient du Markdown du jeu : ses styles ne peuvent pas être encapsulés.
  encapsulation: ViewEncapsulation.None,
  template: `
    <header class="wrap page-head">
      <p class="eyebrow">The Anvil of Fate</p>
      <h1 class="page-title">{{ 'journal.title' | t }}</h1>
      <p class="lede">{{ 'journal.lede' | t }}</p>
    </header>
    @if (i18n.lang() === 'en') { <p class="wrap note">{{ 'common.frenchOnly' | t }}</p> }
    <div class="wrap">
      @if (data.journal(); as versions) {
        @for (v of versions; track $index) {
          <article class="card" style="margin-bottom:16px">
            <h2>{{ v.title }}</h2>
            <p class="muted">{{ v.version }}</p>
            <div class="journal-body" [innerHTML]="v.html"></div>
          </article>
        }
      } @else if (data.failed()) { <p class="muted">{{ 'common.error' | t }}</p> }
      @else { <p class="muted">{{ 'common.loading' | t }}</p> }
    </div>`,
})
export class JournalPage {
  protected readonly i18n = inject(I18n);
  protected readonly data = inject(GameDataService);
}
