import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { I18n, TPipe } from '../../i18n/i18n';

interface Node {
  id: string; name: string; description: string; stat: string; maxRank: number; cost: number; branch: string;
  tier: number; requires: string; requiredRank: number; doubles: boolean; x: number; y: number; keystone: boolean;
}

/** Image du jeu : les positions des améliorations sont exprimées dans ses pixels. */
const WIDTH = 1920;
const HEIGHT = 1080;

type Point = [number, number];
const FORK: Point = [965, 510];
/** Place du nom de chaque branche et trajet du bois jusqu'à sa première amélioration (comme `Limbs` dans le jeu). */
const LIMBS: Record<string, { label: Point; wood: Point[] }> = {
  Fate: { label: [158, 322], wood: [FORK, [880, 495], [785, 508]] },
  Survival: { label: [432, 124], wood: [FORK, [900, 478], [820, 463]] },
  Arsenal: { label: [700, 86], wood: [FORK, [922, 455]] },
  Fury: { label: [960, 36], wood: [FORK] },
  Mobility: { label: [1214, 84], wood: [FORK, [1008, 455]] },
  Elemental: { label: [1490, 124], wood: [FORK, [1030, 478], [1110, 463]] },
  Drone: { label: [1768, 322], wood: [FORK, [1050, 495], [1145, 508]] },
};
/** Tronc et racines : du foyer à la fourche, puis vers les trois améliorations du bas. */
const TRUNK: Point[][] = [
  [[966, 770], [984, 690], [962, 612], [950, 562], FORK],
  [[966, 770], [850, 806], [722, 765]],
  [[966, 770], [1090, 822], [1225, 812], [1350, 868], [1482, 902]],
];

/** Courbe passant par tous les points (Catmull-Rom converti en Bézier). */
function smooth(p: Point[]): string {
  let d = `M${p[0].join(' ')}`;
  for (let i = 0; i + 1 < p.length; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
    d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`;
  }
  return d;
}

const BRANCHES: Record<string, { name: string; color: string }> = {
  Survival: { name: 'BLINDAGE', color: '#f99589' },
  Arsenal: { name: 'ARSENAL', color: '#ffdd7c' },
  Fury: { name: 'FUREUR', color: '#ffad60' },
  Mobility: { name: 'PROPULSION', color: '#59e1ff' },
  Elemental: { name: 'ÉLÉMENTS', color: '#ddaaff' },
  Drone: { name: 'DRONE', color: '#95ffe1' },
  Fate: { name: 'DESTIN', color: '#ffa0d3' },
  Core: { name: 'TRONC COMMUN', color: '#ffa348' },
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
      <p class="eyebrow">Anvil of Fate</p>
      <h1 class="page-title">{{ 'forge.title' | t }}</h1>
      <p class="lede">{{ 'forge.lede' | t }} {{ 'forge.hint' | t }}</p>
    </header>
    @if (i18n.lang() === 'en') { <p class="wrap note">{{ 'common.frenchOnly' | t }}</p> }
    <div class="wrap">
      <div class="scroll">
        <div class="tree" (mouseleave)="active.set(null)">
          <svg [attr.viewBox]="'0 0 ' + width + ' ' + height" role="group" [attr.aria-label]="'forge.title' | t">
            <image href="images/forge-yggdrasil.jpg" [attr.width]="width" [attr.height]="height" />
            @for (flow of flows(); track flow.d) {
              <g class="sap" [style.color]="flow.color"><path class="glow" [attr.d]="flow.d" /><path [attr.d]="flow.d" /><path class="pearl" [attr.d]="flow.d" /></g>
            }
            @for (title of titles(); track title.name) {
              <text class="branch" [attr.x]="title.label[0]" [attr.y]="title.label[1]" [attr.fill]="title.color">{{ title.name }}</text>
            }
            @for (n of nodes(); track n.id) {
              <g class="node" tabindex="0" role="button" [attr.aria-label]="n.name" [style.color]="color(n)"
                [class.on]="active()?.id === n.id" (mouseenter)="active.set(n)" (focus)="active.set(n)" (click)="active.set(n)">
                <circle [attr.cx]="n.x" [attr.cy]="n.y" [attr.r]="n.keystone ? 39 : 28" />
                <path [attr.d]="icon(n)" [attr.transform]="iconPlace(n)" />
              </g>
            }
          </svg>
          @if (active(); as n) {
            <div class="tip" role="status" [style.left.%]="n.x / width * 100" [style.top.%]="n.y / height * 100"
              [class.above]="n.y > height / 2" [class.left]="n.x < 400" [class.right]="n.x > width - 400" [style.borderColor]="color(n)">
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
    .scroll { overflow-x: auto; border: 1px solid var(--rule-strong); border-radius: 12px; background-color: var(--hull); }
    .tree { position: relative; min-width: 900px; }
    svg { display: block; width: 100%; height: auto; }
    .sap path { fill: none; stroke: color-mix(in srgb, currentColor 60%, #fff); stroke-width: 4; stroke-linecap: round; }
    .sap .glow { stroke: currentColor; stroke-width: 16; opacity: .22; }
    .sap .pearl { stroke: #fff6dc; stroke-width: 9; stroke-dasharray: .1 190; animation: rise 3.2s linear infinite; }
    @keyframes rise { from { stroke-dashoffset: 190.1; } to { stroke-dashoffset: 0; } }
    @media (prefers-reduced-motion: reduce) { .sap .pearl { animation: none; } }
    text { text-anchor: middle; }
    .branch { font: 600 25px var(--f-display); letter-spacing: .1em; paint-order: stroke; stroke: #000c; stroke-width: 5px; }
    .node { cursor: pointer; outline: none; }
    .node circle { fill: #170f0bf5; stroke: currentColor; stroke-width: 3; transition: fill .15s; }
    .node path { fill: none; stroke: #fff; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
    .node.on circle, .node:focus-visible circle { fill: color-mix(in srgb, currentColor 45%, #090c13); stroke: #fff; stroke-width: 4; }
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
  protected readonly width = WIDTH;
  protected readonly height = HEIGHT;
  protected readonly nodes = toSignal(inject(HttpClient).get<Node[]>('data/forge.json'), { initialValue: [] });
  protected readonly active = signal<Node | null>(null);

  /** Lumière du foyer jusqu'au bout de chaque branche. */
  protected readonly flows = computed(() => this.nodes().length ? [
    ...TRUNK.map(path => ({ d: smooth(path), color: BRANCHES['Core'].color })),
    ...Object.entries(LIMBS).map(([id, limb]) => ({
      d: smooth([...limb.wood, ...this.nodes().filter(n => n.branch === id).sort((a, b) => a.tier - b.tier).map((n): Point => [n.x, n.y])]),
      color: BRANCHES[id].color,
    })),
  ] : []);

  protected readonly titles = computed(() => Object.entries(LIMBS).map(([id, limb]) => ({ ...BRANCHES[id], label: limb.label })));

  protected branch(n: Node) { return BRANCHES[n.branch]; }
  protected color(n: Node) { return BRANCHES[n.branch].color; }
  protected icon(n: Node) { return ICONS[n.branch === 'Core' && n.tier === 0 ? 'anvil' : (STAT_ICONS[n.stat] ?? 'shock')]; }
  protected iconPlace(n: Node) {
    const size = n.keystone ? 1.9 : 1.35;
    return `translate(${n.x - 12 * size} ${n.y - 12 * size}) scale(${size})`;
  }
  protected required(n: Node) { return this.nodes().find(p => p.id === n.requires)?.name; }
}
