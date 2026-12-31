import { Component, input } from '@angular/core';
import { TPipe } from '../i18n/i18n';
import { LazyVideo } from './lazy-video';
import { BOSS_SHOT, Shot } from './shots';

/** Une séquence en grand, titre au-dessus : les sept boss par défaut, ou les entrées en partie. Accueil et page Le jeu. */
@Component({
  selector: 'aof-boss-reel',
  imports: [TPipe, LazyVideo],
  template: `
    <h2>{{ shot().title | t }}</h2>
    <p>{{ shot().text | t }}</p>
    <video [aofLazyVideo]="'images/screens/' + shot().id + '.mp4'" [poster]="'images/screens/' + shot().id + '.jpg'"
      width="1280" height="720" [attr.aria-label]="shot().title | t"></video>`,
  styles: `
    :host { display: block; text-align: center; text-shadow: 0 0 6px var(--void), 0 1px 14px var(--void); }
    h2 { margin: 0 0 8px; font: 600 26px var(--f-display); }
    p { margin: 0 auto 20px; color: var(--ink-dim); font-size: 18px; }
    video { display: block; width: 100%; height: auto; border: 1px solid var(--rule-strong); border-radius: 12px; background: var(--hull); }
  `,
})
export class BossReel {
  readonly shot = input<Shot>(BOSS_SHOT);
}
