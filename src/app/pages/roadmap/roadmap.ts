import { Component, inject } from '@angular/core';
import { I18n, TPipe } from '../../i18n/i18n';

/** Feuille de route choisie à la main (docs/Architecture.md du jeu). */
@Component({
  selector: 'aof-roadmap',
  imports: [TPipe],
  template: `
    <header class="wrap page-head">
      <p class="eyebrow">The Anvil of Fate</p>
      <h1 class="page-title">{{ 'roadmap.title' | t }}</h1>
      <p class="lede">{{ 'roadmap.lede' | t }}</p>
    </header>
    @if (i18n.lang() === 'en') { <p class="wrap note">{{ 'common.frenchOnly' | t }}</p> }
    <div class="wrap grid">
      @for (p of phases; track p.title) {
        <article class="card">
          <h2>{{ p.title }}</h2>
          <p><strong>{{ p.state }}</strong></p>
          <ul>@for (item of p.items; track item) { <li>{{ item }}</li> }</ul>
        </article>
      }
    </div>`,
})
export class RoadmapPage {
  protected readonly i18n = inject(I18n);
  protected readonly phases = [
    { title: 'Survie et combat', state: 'Fait', items: ['Armes, compétences, synergies et évolutions', 'Effets d’attaque réalistes', 'Armes en lévitation autour du conquérant', 'Vue isométrique ou à la troisième personne'] },
    { title: 'Progression et Forge', state: 'Fait', items: ['Arbre de la Forge : spécialisations, Drone et Destin', 'Améliorations sans rang maximal', 'Conquérants, supports et couleurs à débloquer', 'Hall of Fame : records et planètes conquises'] },
    { title: 'Conquête et Galaxie', state: 'Fait', items: ['Planètes à conquérir une par une, sans fin', 'Sept territoires : Désert, Collines, Plaine aux rivières, Cols de pierre, Cité aztèque, Château et Baie des Pirates', 'Équipement gardé d’un portail à l’autre, avec un Péril qui monte'] },
    { title: 'Monstres et boss', state: 'Fait', items: ['Un boss à la fin de chacun des sept territoires', 'Des monstres à thème sur chaque carte', 'Des monstres spéciaux, plus durs'] },
    { title: 'Art et animations', state: 'En cours', items: ['Conquérants refaits en 3D, avec des couleurs pièce par pièce', 'Décors des territoires retravaillés', 'Animations de tirs, lancers et incantations à venir'] },
    { title: 'Équilibrage', state: 'En cours', items: ['Difficulté par planète et force du Péril', 'Gains d’Or et prix de la Forge'] },
    { title: 'Envisagé', state: 'À venir', items: ['Un second ingénieur et sa tourelle à aiguilles', 'Des monstres aux comportements nouveaux', 'Hauts faits', 'Classements en ligne'] },
    { title: 'Finitions', state: 'À venir', items: ['Revue complète : performances, bugs et confort de jeu'] },
  ];
}
