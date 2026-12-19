import { Component, inject } from '@angular/core';
import { I18n, TPipe } from '../../i18n/i18n';
import { GameDataService } from '../../data/game-data';

@Component({
  selector: 'aof-characters',
  imports: [TPipe],
  styles: [`.card{border-top:3px solid var(--accent)}.portrait{display:block;width:100%;height:340px;object-fit:contain;background:radial-gradient(ellipse at 50% 85%,color-mix(in srgb,var(--accent) 28%,transparent),transparent 65%)}.colors{display:flex;flex-wrap:wrap;gap:14px;list-style:none;padding:0}.colors li{display:flex;align-items:center;gap:8px}.swatch{width:22px;height:22px;border-radius:50%;border:1px solid var(--ink-faint)}dl{margin:10px 0 0;display:grid;grid-template-columns:auto 1fr;gap:4px 12px;font-size:15px}dt{color:var(--ink-faint)}dd{margin:0}`],
  template: `
    <header class="wrap page-head">
      <p class="eyebrow">The Anvil of Fate</p>
      <h1 class="page-title">{{ 'characters.title' | t }}</h1>
      <p class="lede">{{ 'characters.lede' | t }}</p>
    </header>
    @if (i18n.lang() === 'en') { <p class="wrap note">{{ 'common.frenchOnly' | t }}</p> }
    <div class="wrap">
      @if (data.characters(); as list) {
        <div class="grid">
          @for (c of list; track c.id) {
            <article class="card" [style.--accent]="c.accent">
              @if (c.image) { <img class="portrait" [src]="c.image" [alt]="c.name" loading="lazy" width="640" height="800"> }
              <h2>{{ c.name }}</h2>
              <p>{{ c.summary }}</p>
              <dl>
                <dt>{{ 'characters.weapon' | t }}</dt><dd>{{ c.weapon }}</dd>
                <dt>{{ 'characters.stats' | t }}</dt><dd>{{ c.stats }}</dd>
                @if (c.trait) { <dt>{{ 'characters.trait' | t }}</dt><dd>{{ c.trait }}</dd> }
                <dt>{{ 'characters.cost' | t }}</dt><dd>{{ c.cost ? c.cost + ' ' + ('common.fragments' | t) : ('common.free' | t) }}</dd>
              </dl>
            </article>
          }
        </div>
      } @else if (data.failed()) { <p class="muted">{{ 'common.error' | t }}</p> }
      @else { <p class="muted">{{ 'common.loading' | t }}</p> }
      <h2>{{ 'characters.colors' | t }}</h2>
      <p>{{ 'characters.colorsText' | t }}</p>
      <ul class="colors">
        @for (s of skins; track s.name) {
          <li><span class="swatch" [style.background]="s.color"></span>{{ s.name }} · {{ s.cost ? s.cost + ' ' + ('common.fragments' | t) : ('common.free' | t) }}</li>
        }
      </ul>
    </div>`,
})
export class CharactersPage {
  protected readonly i18n = inject(I18n);
  protected readonly data = inject(GameDataService);
  // Variantes de couleur, les mêmes pour tous les survivants (ProgressionSubsystem.cpp du jeu).
  protected readonly skins = [
    { name: 'Origine', color: 'linear-gradient(135deg,#8a8f99,#e8e8e8)', cost: 0 },
    { name: 'Écarlate', color: '#d91f1a', cost: 60 },
    { name: 'Arctique', color: '#bfebff', cost: 60 },
    { name: 'Jade', color: '#1ab373', cost: 90 },
    { name: 'Ombre', color: '#14141f', cost: 120 },
    { name: 'Or forgé', color: '#ffb82e', cost: 250 },
  ];
}
