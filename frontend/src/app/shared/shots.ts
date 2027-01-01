import { TKey } from '../i18n/fr';

/** Une séquence du jeu, dans `images/screens/` : `<id>.mp4` et `<id>.webp` légers pour les pages ;
 *  `<id>-1080p.mp4` et `<id>.jpg` à télécharger depuis Médias (jeu : `tools/trailer/site_videos.py`). */
export interface Shot { id: string; title: TKey; text?: TKey }

/** Une image fixe, montrée seulement dans la galerie : `images/screens/<id>.jpg`. */
export const STILLS: readonly { id: string; title: TKey }[] = [
  { id: 'plaine-panorama', title: 'still.plain.title' },
  { id: 'mine-panorama', title: 'still.mine.title' },
  { id: 'chateau-trone', title: 'still.throne.title' },
  { id: 'chateau-banquet', title: 'still.banquet.title' },
  { id: 'chateau-village', title: 'still.village.title' },
  { id: 'portail-azteque', title: 'still.portal.title' },
];

/** Les sept boss, une seconde chacun (jeu : `capture_videos_site.ps1 -Only boss`). */
export const BOSS_SHOT: Shot = { id: 'boss', title: 'shot.boss.title', text: 'shot.boss.text' };

/** Trois entrées en partie à la suite : Dark, Frozen, Guerrier sismique (jeu : `tools/trailer/entrees.py`). Le titre suffit. */
export const ENTRANCES_SHOT: Shot = { id: 'entrees', title: 'shot.entrances.title' };

/** Dans l'ordre de l'accueil : la horde d'abord, avec le bouton de téléchargement. */
export const SHOTS: readonly Shot[] = [
  { id: 'chateau-vues', title: 'shot.horde.title', text: 'shot.horde.text' },
  BOSS_SHOT,
  ENTRANCES_SHOT,
  { id: 'chateau-iso', title: 'shot.view.title' },
  { id: 'pyromane', title: 'shot.fire.title' },
  { id: 'drones', title: 'shot.drones.title' },
  // Les achats s'enchaînent dans l'arbre (jeu : prise 12 de `tools/trailer/prises.py`).
  { id: 'forge-arbre', title: 'shot.forge.title' },
  { id: 'collines-tps', title: 'shot.spin.title', text: 'shot.spin.text' },
  { id: 'desert-tps', title: 'shot.desert.title', text: 'shot.desert.text' },
  { id: 'azteque-iso', title: 'shot.city.title', text: 'shot.city.text' },
];
