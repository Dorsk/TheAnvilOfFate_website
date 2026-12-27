import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { I18n, TPipe } from '../../i18n/i18n';

interface Node {
  id: string; name: string; description: string; stat: string; maxRank: number; cost: number; branch: string;
  tier: number; requires: string; requiredRank: number; doubles: boolean; x: number; y: number; keystone: boolean;
}

/** Même décalage que dans le jeu : la rangée des noms de branches reste libre au-dessus de l'arbre. */
const DROP = 50;
/** La branche Destin déborde à gauche de la toile (x négatif dans le jeu). */
const LEFT = -100;
const WIDTH = 1600;
const HEIGHT = 800;

const BRANCHES: Record<string, { name: string; tag: string; color: string }> = {
  Survival: { name: 'BLINDAGE', tag: 'Tenir face aux hordes', color: '#f99589' },
  Arsenal: { name: 'ARSENAL', tag: 'Abattre plus vite', color: '#ffdd7c' },
  Fury: { name: 'FUREUR', tag: 'Frapper plus fort, plus vite', color: '#ffad60' },
  Mobility: { name: 'PROPULSION', tag: 'Bouger, relancer', color: '#59e1ff' },
  Elemental: { name: 'ÉLÉMENTS', tag: 'Feu, gel, foudre, séisme', color: '#ddaaff' },
  Drone: { name: 'DRONE', tag: "Ramasser l'XP", color: '#95ffe1' },
  Fate: { name: 'DESTIN', tag: 'Choisir ses dons', color: '#ffa0d3' },
  Core: { name: 'TRONC COMMUN', tag: '', color: '#ffefc4' },
};

/** Icônes au trait (boîte 24 × 24), choisies comme dans le jeu selon la statistique du nœud. */
const ICONS: Record<string, string> = {
  anvil: 'M3 7h13c0 3 2 4 5 4v1h-7l-1 4h3v2H8v-2h3l-1-4C6 12 3 10 3 7z',
  shield: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM12 8v7M9 11h6',
  bullet: 'M9 10c0-4 3-7 3-7s3 3 3 7v7H9zM9 20h6',
  gear: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M6 18l2-2M16 8l2-2',
  dash: 'M11 7l6 5-6 5M4 9h6M4 12h9M4 15h6',
  fire: 'M4 8h11M4 12h14M4 16h11',
  crosshair: 'M12 6a6 6 0 100 12 6 6 0 000-12zM12 3v5M12 16v5M3 12h5M16 12h5',
  shock: 'M12 12h.01M8 12a4 4 0 108 0 4 4 0 10-8 0M4 12a8 8 0 1016 0 8 8 0 10-16 0',
  bolt: 'M13 3L6 14h5l-1 7 8-12h-5z',
  reroll: 'M19 12a7 7 0 11-2-5M17 3v4h-4',
  ban: 'M12 4a8 8 0 100 16 8 8 0 100-16M6.5 6.5l11 11',
  skip: 'M5 6l7 6-7 6zM13 6l7 6-7 6z',
  cards: 'M4 7h9v13H4zM9 7V4h11v13h-7',
  magnet: 'M6 4v8a6 6 0 0012 0V4h-4v8a2 2 0 01-4 0V4zM6 8h4M14 8h4',
};
const STAT_ICONS: Record<string, string> = {
  MaxHealth: 'shield', Damage: 'bullet', FireRate: 'gear', Pierce: 'dash', ProjectileCount: 'fire', MoveSpeed: 'dash',
  Cooldown: 'gear', Range: 'crosshair', Area: 'shock', EffectDuration: 'bolt', PickupRadius: 'magnet',
  DroneCount: 'magnet', DroneCapacity: 'magnet', DroneSpeed: 'dash',
  RerollCharges: 'reroll', BanCharges: 'ban', SkipUnlock: 'skip', ExtraChoice: 'cards',
};

@Component({
  selector: 'aof-forge',
  imports: [TPipe],
  template: `
    <header class="wrap page-head">
      <p class="eyebrow">The Anvil of Fate</p>
      <h1 class="page-title">{{ 'forge.title' | t }}</h1>
      <p class="lede">{{ 'forge.lede' | t }} {{ 'forge.hint' | t }}</p>
    </header>
    @if (i18n.lang() === 'en') { <p class="wrap note">{{ 'common.frenchOnly' | t }}</p> }
    <div class="wrap">
      <div class="scroll" style="background-image: url(images/forge-bg.jpg)">
        <div class="tree" (mouseleave)="active.set(null)">
          <svg [attr.viewBox]="left + ' 0 ' + width + ' ' + height" role="group" [attr.aria-label]="'forge.title' | t">
            @for (link of links(); track link.id) {
              <line [attr.x1]="link.x1" [attr.y1]="link.y1" [attr.x2]="link.x2" [attr.y2]="link.y2" [attr.stroke]="link.color" />
            }
            @for (title of titles(); track title.name) {
              <text class="branch" [attr.x]="title.x" y="24" [attr.fill]="title.color">{{ title.name }}</text>
              <text class="tag" [attr.x]="title.x" y="44">{{ title.tag }}</text>
            }
            @for (n of nodes(); track n.id) {
              <g class="node" tabindex="0" role="button" [attr.aria-label]="n.name" [style.color]="color(n)"
                [class.on]="active()?.id === n.id" (mouseenter)="active.set(n)" (focus)="active.set(n)" (click)="active.set(n)">
                <circle [attr.cx]="n.x" [attr.cy]="n.y + drop" [attr.r]="n.keystone ? 40 : 28" />
                <path [attr.d]="icon(n)" [attr.transform]="iconPlace(n)" />
                <text class="name" [attr.x]="n.x" [attr.y]="n.y + drop + (n.keystone ? 58 : 45)">{{ n.name }}</text>
              </g>
            }
          </svg>
          @if (active(); as n) {
            <div class="tip" role="status" [style.left.%]="(n.x - left) / width * 100" [style.top.%]="(n.y + drop) / height * 100"
              [class.above]="n.y + drop > height / 2" [class.left]="n.x - left < 260" [class.right]="n.x - left > width - 260" [style.borderColor]="color(n)">
              <p class="kicker" [style.color]="color(n)">{{ branch(n).name }} · {{ 'forge.tier' | t: { n: n.tier + 1 } }}</p>
              <h3>{{ n.name }}</h3>
              <p>{{ n.description }}</p>
              <p class="dim">{{ n.maxRank ? ('forge.ranks' | t: { n: n.maxRank }) : ('forge.endless' | t) }}</p>
              <p class="price">{{ 'forge.price' | t: { n: n.cost } }} ◆</p>
              @if (required(n); as parent) { <p class="dim">{{ 'forge.requires' | t: { name: parent, n: n.requiredRank } }}</p> }
            </div>
          }
        </div>
      </div>
    </div>`,
  styles: `
    .scroll { overflow-x: auto; border: 1px solid var(--rule-strong); border-radius: 12px; background-color: var(--hull); background-position: center; background-size: cover; }
    .tree { position: relative; min-width: 900px; background: #05070c99; }
    svg { display: block; width: 100%; height: auto; }
    line { stroke-width: 4; opacity: .7; }
    text { text-anchor: middle; }
    .branch { font: 600 20px var(--f-display); letter-spacing: .18em; }
    .tag { fill: var(--ink-dim); font-size: 13px; }
    .node { cursor: pointer; outline: none; }
    .node circle { fill: #090c13; stroke: currentColor; stroke-width: 3; transition: fill .15s; }
    .node path { fill: none; stroke: #fff; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
    .node.on circle, .node:focus-visible circle { fill: color-mix(in srgb, currentColor 45%, #090c13); stroke: #fff; stroke-width: 4; }
    .name { fill: #fff; font-size: 14px; paint-order: stroke; stroke: #000c; stroke-width: 4px; }
    .tip { position: absolute; z-index: 2; width: 270px; transform: translate(-50%, 40px); padding: 12px 14px; border: 1px solid; border-radius: 10px; background: #0b0f17f5; pointer-events: none; }
    .tip.above { transform: translate(-50%, calc(-100% - 40px)); }
    .tip.left { translate: 35% 0; }
    .tip.right { translate: -35% 0; }
    .tip h3 { margin: 2px 0 6px; font: 600 19px var(--f-body); }
    .tip p { margin: 4px 0; line-height: 1.4; font-size: 14px; }
    .kicker { font: 600 11px var(--f-mono); letter-spacing: .1em; }
    .dim { color: var(--ink-dim); }
    .price { color: var(--ember-2); font-weight: 600; }
  `,
})
export class ForgePage {
  protected readonly i18n = inject(I18n);
  protected readonly left = LEFT;
  protected readonly width = WIDTH;
  protected readonly height = HEIGHT;
  protected readonly drop = DROP;
  protected readonly nodes = toSignal(inject(HttpClient).get<Node[]>('data/forge.json'), { initialValue: [] });
  protected readonly active = signal<Node | null>(null);

  protected readonly links = computed(() => {
    const byId = new Map(this.nodes().map(n => [n.id, n]));
    return this.nodes().flatMap(n => {
      const p = byId.get(n.requires);
      return p ? [{ id: n.id, x1: p.x, y1: p.y + DROP, x2: n.x, y2: n.y + DROP, color: this.color(n) }] : [];
    });
  });

  protected readonly titles = computed(() => Object.entries(BRANCHES)
    .filter(([id]) => id !== 'Core')
    .flatMap(([id, b]) => {
      const own = this.nodes().filter(n => n.branch === id);
      return own.length ? [{ ...b, x: own.reduce((sum, n) => sum + n.x, 0) / own.length }] : [];
    }));

  protected branch(n: Node) { return BRANCHES[n.branch]; }
  protected color(n: Node) { return BRANCHES[n.branch].color; }
  protected icon(n: Node) { return ICONS[n.branch === 'Core' && n.tier === 0 ? 'anvil' : (STAT_ICONS[n.stat] ?? 'shock')]; }
  protected iconPlace(n: Node) {
    const size = n.keystone ? 1.9 : 1.35;
    return `translate(${n.x - 12 * size} ${n.y + DROP - 12 * size}) scale(${size})`;
  }
  protected required(n: Node) { return this.nodes().find(p => p.id === n.requires)?.name; }
}
