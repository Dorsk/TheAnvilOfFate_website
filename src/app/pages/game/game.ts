import { Component, inject } from '@angular/core';
import { I18n, TPipe } from '../../i18n/i18n';

@Component({
  selector: 'aof-game',
  imports: [TPipe],
  template: `
    <header class="wrap page-head">
      <p class="eyebrow">The Anvil of Fate</p>
      <h1 class="page-title">{{ 'game.title' | t }}</h1>
      <p class="lede">{{ 'game.lede' | t }}</p>
    </header>
    <div class="wrap">
      <div class="card"><p class="muted">{{ 'common.soon' | t }}</p></div></div>`,
})
export class GamePage {
  protected readonly i18n = inject(I18n);
}
