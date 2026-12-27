import { Component, computed, inject, signal } from '@angular/core';
import { I18n, TPipe } from '../../i18n/i18n';
import { GameDataService, Weapon } from '../../data/game-data';

/** Emblème et couleur de chaque arme, par nom français. */
const LOOKS: Record<string, [string, string]> = {
  'Blaster': ['🔫', '#4fd8ff'], 'Lance laser': ['🔦', '#ff4fa3'], 'Canon plasma': ['🟣', '#b06bff'], 'Arc électrique': ['⚡', '#4f8dff'],
  'Épée longue': ['🗡️', '#c9d6e8'], 'Anneau thermique': ['⭕', '#ff7a2a'], 'Disques orbitaux': ['💿', '#ff5fd2'], 'Pic de glace': ['❄️', '#8fe9ff'],
  'Boule de feu': ['🔥', '#ff5a1f'], 'Tourelle à flammes': ['🗼', '#ff9d2a'], 'Flèche perforante': ['🏹', '#7be35b'], 'Marteau sismique': ['🔨', '#d9a05b'],
  'Gantelets à piston': ['🥊', '#ff4d4d'], 'Dagues de phase': ['🔪', '#a98bff'], 'Harpon gravitationnel': ['🔱', '#35d0c0'],
  'Javelots de jade': ['🐍', '#38d68a'], 'Lame sombre': ['🌑', '#8a4dff'], 'Nova cryogénique': ['🧊', '#63c8ff'], 'Grenade gravitique': ['💣', '#e05bff'],
};

/** Les armes, leur support et leur évolution. Données : `public/data/weapons.json`. */
@Component({
  selector: 'aof-weapons',
  imports: [TPipe],
  styles: [`.picker{display:grid;grid-template-columns:minmax(0,3fr) minmax(280px,2fr);gap:24px;align-items:start;margin-bottom:40px}@media (max-width:800px){.picker{grid-template-columns:1fr}.stage{order:-1}}h2{margin:0 0 10px;color:var(--ember-2);font:600 15px var(--f-mono);letter-spacing:.1em;text-transform:uppercase}.thumbs{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:10px;margin-bottom:20px}.thumb{display:flex;flex-direction:column;padding:0;overflow:hidden;border:2px solid var(--rule);border-radius:10px;background:var(--hull);color:var(--ink);font:600 13px/1.25 var(--f-body);cursor:pointer;transition:transform .15s,box-shadow .15s}.thumb:hover{transform:translateY(-3px)}.thumb.on{border-color:var(--c);box-shadow:0 0 20px var(--c)}.thumb>span:last-child{padding:6px 4px}.art{position:relative;display:flex;align-items:center;justify-content:center;aspect-ratio:1;overflow:hidden;background:radial-gradient(circle at 50% 35%,var(--c),var(--deep) 78%)}.art img{width:100%;height:100%;object-fit:cover;object-position:50% 15%}.art b{position:absolute;right:4px;bottom:2px;font-size:22px;filter:drop-shadow(0 0 6px var(--c))}.art.solo b{position:static;font-size:52px}.card-art .art.solo b{font-size:130px}.stage{position:sticky;top:90px}.flip{display:block;width:100%;height:520px;padding:0;border:0;background:none;color:var(--ink);font:inherit;perspective:1000px;cursor:pointer}.inner{position:relative;display:block;height:100%;transform-style:preserve-3d;transition:transform .6s}.flip.on .inner{transform:rotateY(180deg)}.face{position:absolute;inset:0;display:flex;flex-direction:column;overflow:hidden;border:2px solid var(--c);border-radius:16px;background:var(--deep);box-shadow:0 0 28px var(--c);backface-visibility:hidden}.card-art{flex:1;min-height:0}.card-art .art{height:100%;aspect-ratio:auto}.card-art .art img{object-position:50% 20%}.label{padding:12px 16px}.label strong{display:block;font-size:22px}.label small{font-size:14px}.hint{display:block;margin-top:6px;color:var(--ember-2)}.back{transform:rotateY(180deg);align-items:center;justify-content:center;gap:12px;padding:24px;background:radial-gradient(circle at 50% 0,var(--c),var(--deep) 70%)}.back .icon{font-size:72px}.name-evo{color:var(--ember-2);font:800 28px/1.15 var(--f-display);text-transform:uppercase;text-shadow:0 0 14px #000}.recipe{padding:10px 14px;border-radius:10px;background:#000a}@media (prefers-reduced-motion:reduce){.inner,.thumb{transition:none}}.scroll{overflow-x:auto;border:1px solid var(--rule);border-radius:12px;background:var(--hull)}table{width:100%;min-width:760px;border-collapse:collapse}th,td{padding:10px 14px;text-align:left;vertical-align:top;border-bottom:1px solid var(--rule)}thead th{color:var(--ember-2);font:600 12px var(--f-mono);letter-spacing:.1em;text-transform:uppercase}tbody tr:last-child>*{border-bottom:0}td small,th small{display:block;color:var(--ink-faint);font-weight:400;font-size:13px}.evolution{color:var(--ember);font-weight:600}`],
  template: `
    <header class="wrap page-head">
      <p class="eyebrow">The Anvil of Fate</p>
      <h1 class="page-title">{{ 'weapons.title' | t }}</h1>
      <p class="lede">{{ 'weapons.lede' | t }}</p>
      <p class="note">{{ 'weapons.note' | t }}</p>
    </header>
    <div class="wrap">
      @if (data.weapons(); as weapons) {
        @if (selected(); as current) {
          <div class="picker">
            <div>
              @for (group of groups(); track group.title) {
                <h2>{{ group.title | t }}</h2>
                <div class="thumbs">
                  @for (weapon of group.weapons; track weapon.name.fr) {
                    <button type="button" class="thumb" [class.on]="weapon === current" [attr.aria-pressed]="weapon === current"
                            [style.--c]="color(weapon)" (click)="select(weapon)">
                      <span class="art" [class.solo]="!portrait(weapon)">
                        @if (portrait(weapon); as src) { <img [src]="src" alt="" loading="lazy"> }
                        <b aria-hidden="true">{{ icon(weapon) }}</b>
                      </span>
                      <span>{{ weapon.name[i18n.lang()] }}</span>
                    </button>
                  }
                </div>
              }
            </div>
            <div class="stage" [style.--c]="color(current)">
              <button type="button" class="flip" [class.on]="flipped()" (click)="flipped.set(!flipped())" [attr.aria-pressed]="flipped()">
                <span class="inner">
                  <span class="face" [attr.aria-hidden]="flipped()">
                    <span class="card-art">
                      <span class="art" [class.solo]="!portrait(current)">
                        @if (portrait(current); as src) { <img [src]="src" alt=""> }
                        <b aria-hidden="true">{{ icon(current) }}</b>
                      </span>
                    </span>
                    <span class="label">
                      <strong>{{ current.name[i18n.lang()] }}</strong>
                      <small>
                        @if (current.owner; as owner) { {{ owner[i18n.lang()] }} }
                        @else { {{ 'weapons.buy' | t: { n: current.price } }} }
                      </small>
                      <span class="hint">{{ 'weapons.reveal' | t }}</span>
                    </span>
                  </span>
                  <span class="face back" [attr.aria-hidden]="!flipped()">
                    <span class="icon" aria-hidden="true">{{ icon(current) }}</span>
                    <span class="name-evo">{{ current.evolution[i18n.lang()] }}</span>
                    <span>{{ current.effect[i18n.lang()] }}</span>
                    <span class="recipe">
                      {{ 'weapons.level' | t }} + {{ current.support[i18n.lang()] }}
                      (@if (current.supportPrice) { {{ 'weapons.gold' | t: { n: current.supportPrice } }} } @else { {{ 'common.free' | t }} })
                    </span>
                  </span>
                </span>
              </button>
            </div>
          </div>
        }
        <h2>{{ 'weapons.recap' | t }}</h2>
        <div class="scroll" tabindex="0" role="region" [attr.aria-label]="'weapons.title' | t">
          <table>
            <thead>
              <tr>
                <th scope="col">{{ 'weapons.weapon' | t }}</th>
                <th scope="col">{{ 'weapons.support' | t }}</th>
                <th scope="col">{{ 'weapons.evolution' | t }}</th>
              </tr>
            </thead>
            <tbody>
              @for (weapon of weapons; track weapon.name.fr) {
                <tr>
                  <th scope="row">
                    {{ weapon.name[i18n.lang()] }}
                    <small>
                      @if (weapon.owner; as owner) { {{ owner[i18n.lang()] }} }
                      @else { {{ 'weapons.buy' | t: { n: weapon.price } }} }
                    </small>
                  </th>
                  <td>
                    {{ weapon.support[i18n.lang()] }}
                    <small>
                      @if (weapon.supportPrice) { {{ 'weapons.gold' | t: { n: weapon.supportPrice } }} }
                      @else { {{ 'common.free' | t }} }
                    </small>
                  </td>
                  <td>
                    <span class="evolution">{{ weapon.evolution[i18n.lang()] }}</span>
                    <small>{{ weapon.effect[i18n.lang()] }}</small>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <p class="muted">{{ (data.failed() ? 'common.error' : 'common.loading') | t }}</p>
      }
    </div>`,
})
export class WeaponsPage {
  protected readonly i18n = inject(I18n);
  protected readonly data = inject(GameDataService);
  protected readonly flipped = signal(false);
  private readonly picked = signal<Weapon | null>(null);
  protected readonly selected = computed(() => this.picked() ?? this.data.weapons()?.[0] ?? null);
  /** Les armes de conquérant, puis celles qui s'achètent et n'ont donc pas de portrait. */
  protected readonly groups = computed(() => {
    const all = this.data.weapons() ?? [];
    return [
      { title: 'weapons.heroes' as const, weapons: all.filter(w => w.owner) },
      { title: 'weapons.bought' as const, weapons: all.filter(w => !w.owner) },
    ];
  });

  protected select(weapon: Weapon): void {
    this.picked.set(weapon);
    this.flipped.set(false);
  }

  protected icon(weapon: Weapon): string {
    return LOOKS[weapon.name.fr]?.[0] ?? '⚔️';
  }

  protected color(weapon: Weapon): string {
    return LOOKS[weapon.name.fr]?.[1] ?? '#ff6a2a';
  }

  protected portrait(weapon: Weapon): string | null {
    return this.data.characters()?.find(c => c.name === weapon.owner?.fr)?.image ?? null;
  }
}
