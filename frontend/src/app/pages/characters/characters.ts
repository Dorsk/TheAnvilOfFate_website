import { Component, inject } from '@angular/core';
import { I18n, TPipe } from '../../i18n/i18n';
import { GameDataService } from '../../data/game-data';

@Component({
  selector: 'aof-characters',
  imports: [TPipe],
  styles: [`.card{border-top:3px solid var(--accent)}.portrait{display:block;width:100%;height:340px;object-fit:contain;background:radial-gradient(ellipse at 50% 85%,color-mix(in srgb,var(--accent) 28%,transparent),transparent 65%)}dl{margin:10px 0 0;display:grid;grid-template-columns:auto 1fr;gap:4px 12px;font-size:15px}dt{color:var(--ink-faint)}dd{margin:0}`],
  template: `
    <header class="wrap page-head">
      <p class="eyebrow">Anvil of Fate</p>
      <h1 class="page-title">{{ 'characters.title' | t }}</h1>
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
                <dt>{{ 'characters.cost' | t }}</dt><dd>{{ (c.cost ? 'characters.doubling' : 'common.free') | t }}</dd>
              </dl>
            </article>
          }
        </div>
      } @else if (data.failed()) { <p class="muted">{{ 'common.error' | t }}</p> }
      @else { <p class="muted">{{ 'common.loading' | t }}</p> }
    </div>`,
})
export class CharactersPage {
  protected readonly i18n = inject(I18n);
  protected readonly data = inject(GameDataService);
}
