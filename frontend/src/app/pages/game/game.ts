import { Component, inject } from '@angular/core';
import { I18n, TPipe } from '../../i18n/i18n';
import { Features } from '../../shared/features';
import { BossReel } from '../../shared/boss-reel';
import { ENTRANCES_SHOT } from '../../shared/shots';

@Component({
  selector: 'aof-game',
  imports: [TPipe, Features, BossReel],
  template: `
    <header class="wrap page-head">
      <p class="eyebrow">Anvil of Fate</p>
      <h1 class="page-title">{{ 'game.title' | t }}</h1>
      <p class="lede">{{ 'game.lede' | t }}</p>
    </header>
    <div class="wrap"><aof-boss-reel /><aof-boss-reel [shot]="entrances" /><aof-features /></div>`,
  styles: `aof-boss-reel { margin-bottom: 56px; }`,
})
export class GamePage {
  protected readonly entrances = ENTRANCES_SHOT;
  protected readonly i18n = inject(I18n);
}
