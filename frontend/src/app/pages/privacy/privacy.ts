import { Component } from '@angular/core';
import { TPipe } from '../../i18n/i18n';

/** Données du classement en ligne et statistiques du jeu (docs/APTABASE.md dans le dépôt du jeu). */
@Component({
  selector: 'aof-privacy',
  imports: [TPipe],
  template: `
    <header class="wrap page-head">
      <p class="eyebrow">The Anvil of Fate</p>
      <h1 class="page-title">{{ 'privacy.title' | t }}</h1>
      <p class="lede">{{ 'privacy.lede' | t }}</p>
    </header>
    <div class="wrap grid">
      @for (part of parts; track part.title) {
        <article class="card"><h2>{{ part.title | t }}</h2><p>{{ part.text | t }}</p></article>
      }
    </div>`,
})
export class PrivacyPage {
  protected readonly parts = [
    { title: 'privacy.what', text: 'privacy.whatText' },
    { title: 'privacy.why', text: 'privacy.whyText' },
    { title: 'privacy.public', text: 'privacy.publicText' },
    { title: 'privacy.keep', text: 'privacy.keepText' },
    { title: 'privacy.address', text: 'privacy.addressText' },
    { title: 'privacy.stats', text: 'privacy.statsText' },
  ] as const;
}
