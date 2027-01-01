import { Component, inject } from '@angular/core';
import { I18n, TPipe } from '../../i18n/i18n';

/** Feuille de route choisie à la main (docs/CHANGELOG.md, DECISIONS.md et TODO.md du jeu). */
@Component({
  selector: 'aof-roadmap',
  imports: [TPipe],
  template: `
    <header class="wrap page-head">
      <p class="eyebrow">Anvil of Fate</p>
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
    { title: 'Survie et combat', state: 'Fait', items: ['Armes, compétences, synergies et évolutions', 'Des tirs qui ricochent d’un ennemi à l’autre', 'Conquérants qui visent et tirent vraiment depuis leur arme', 'Saut écrasant animé pour chaque conquérant', 'Flash électrostatique : boule de plasma, éclairs et protection pendant le saut', 'Vue isométrique ou à la troisième personne'] },
    { title: 'Progression et Forge', state: 'Fait', items: ['La Forge, arbre-monde : spécialisations, Drone et Destin', 'Améliorations sans rang maximal', '77 hauts faits à débloquer', 'Hall of Fame et historique des parties', 'Sauvegardes protégées contre la triche et la corruption'] },
    { title: 'Conquête et Galaxie', state: 'Fait', items: ['Planètes à conquérir une par une, sans fin', 'Sept territoires : Désert rouge, Collines, Plaine aux rivières, Mine, Cité aztèque, Château et Baie des Pirates', 'Équipement gardé d’un portail à l’autre, avec un Péril qui monte', 'Six entrées en scène, dont la Verrière céleste et ses grandes ailes blanches'] },
    { title: 'Conquérants, monstres et boss', state: 'Fait', items: ['Dix-huit conquérants, dont Kalo, le nain à la pioche runique', 'Conquérants, monstres et boss refaits en 3D', 'Un boss à la fin de chacun des sept territoires', 'Des monstres à thème sur chaque carte, et des monstres spéciaux plus durs'] },
    { title: 'Confort de jeu', state: 'Fait', items: ['Menus refaits : Conquérants, Équipement, Forge, conquête et paramètres', 'Réglages graphiques : effets, flashs, mode daltonien, densité du décor', 'Jeu en dix langues'] },
    { title: 'Territoires', state: 'En cours', items: ['Fait : Désert rouge et ses cinq villages, autour d’une oasis', 'Fait : Plaine aux rivières, son village et son moulin', 'Fait : Mine des Nains, roche et sols', 'À venir : suite des détails de la Mine et vie dans la Plaine'] },
    { title: 'Équilibrage', state: 'En cours', items: ['Montée de la horde, minute après minute', 'Force du Péril et difficulté par planète', 'Gains d’Or et prix de la Forge'] },
    { title: 'Tenues et boutique', state: 'En cours', items: ['Nouvelles tenues pour les conquérants', 'Écran de la boutique, pas encore ouvert aux achats'] },
    { title: 'Classement en ligne', state: 'En cours', items: ['Scores partagés entre joueurs : développé, mise en service à venir'] },
    { title: 'Avant la bêta', state: 'À venir', items: ['Parcours complet à la manette', 'Musiques et sons', 'Bande-annonce', 'Aide pour la première partie', 'Performances sur des PC plus modestes et derniers bugs'] },
    { title: 'Envisagé', state: 'À l’étude', items: ['Coopération de un à trois joueurs', 'Un second ingénieur et sa tourelle à aiguilles', 'Des événements en cours de partie et de nouvelles synergies'] },
  ];
}
