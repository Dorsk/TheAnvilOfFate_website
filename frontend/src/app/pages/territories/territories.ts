import { Component, inject } from '@angular/core';
import { I18n, TPipe } from '../../i18n/i18n';
import { TKey } from '../../i18n/fr';

/** Les territoires, dans l'ordre du jeu. Image : `images/territories/<id>.jpg`. */
@Component({
  selector: 'aof-territories',
  imports: [TPipe],
  styles: [`.list{display:grid;gap:24px}article{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:24px;align-items:center;border-left:4px solid var(--accent)}img{display:block;width:100%;height:auto;border-radius:8px}h2{font-size:26px!important}.wip{color:var(--accent);font-weight:600;text-transform:uppercase;letter-spacing:.1em;font-size:13px}@media (max-width:760px){article{grid-template-columns:1fr;gap:12px}}`],
  template: `
    <header class="wrap page-head">
      <p class="eyebrow">The Anvil of Fate</p>
      <h1 class="page-title">{{ 'territories.title' | t }}</h1>
      <p class="lede">{{ 'territories.lede' | t }}</p>
    </header>
    <div class="wrap list">
      @for (territory of territories; track territory.id) {
        <article class="card" [style.--accent]="territory.accent">
          <img [src]="'images/territories/' + territory.id + '.jpg'" [alt]="territory.name | t" loading="lazy" width="1600" height="900">
          <div>
            <h2>{{ territory.name | t }}</h2>
            @if (territory.wip) { <p class="wip">{{ 'territories.wip' | t }}</p> }
            <p>{{ territory.text | t }}</p>
          </div>
        </article>
      }
    </div>`,
})
export class TerritoriesPage {
  protected readonly i18n = inject(I18n);
  protected readonly territories: readonly { id: string; name: TKey; text: TKey; accent: string; wip?: boolean }[] = [
    { id: 'desert', name: 'territories.desert.name', text: 'territories.desert.text', accent: '#e8833a' },
    { id: 'hills', name: 'territories.hills.name', text: 'territories.hills.text', accent: '#b9d24c' },
    { id: 'plain', name: 'territories.plain.name', text: 'territories.plain.text', accent: '#5cb8d8' },
    { id: 'mountain', name: 'territories.mountain.name', text: 'territories.mountain.text', accent: '#b7c0cc' },
    { id: 'aztec', name: 'territories.aztec.name', text: 'territories.aztec.text', accent: '#f2b233' },
    { id: 'castle', name: 'territories.castle.name', text: 'territories.castle.text', accent: '#cc3338' },
    { id: 'pirate', name: 'territories.pirate.name', text: 'territories.pirate.text', accent: '#1abfae' },
  ];
}
