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
    { title: 'Survie et combat', state: 'Fait', items: ['Armes, compétences, synergies et évolutions', 'Tourbillon continu du Guerrier', 'Armes en lévitation autour du conquérant', 'Vue isométrique ou à la troisième personne'] },
    { title: 'Progression et Forge', state: 'Fait', items: ['Arbre de la Forge : spécialisations, Drone et Destin', 'Améliorations sans rang maximal', 'Conquérants et couleurs à débloquer'] },
    { title: 'Conquête et Galaxie', state: 'Fait', items: ['Planètes à conquérir une par une, sans fin', 'Cinq territoires : Désert, Collines, Plaine aux rivières, Cols de pierre et Cité aztèque', 'Conquête conservée d’une partie à l’autre'] },
    { title: 'Château', state: 'En préparation', items: ['Sixième territoire : salles du roi et jardins à la française'] },
    { title: 'Équilibrage', state: 'En cours', items: ['Difficulté par planète', 'Gains de Fragments et prix de la Forge'] },
    { title: 'Boss', state: 'À venir', items: ['Un boss à la fin du temps, dernier ennemi à abattre', 'Des ennemis rares, bien plus durs, riches en expérience'] },
    { title: 'Art et décors', state: 'À venir', items: ['Décors définitifs des territoires', 'Modèles des dernières armes'] },
    { title: 'Finitions', state: 'À venir', items: ['Revue complète : performances, bugs et confort de jeu'] },
  ];
}
