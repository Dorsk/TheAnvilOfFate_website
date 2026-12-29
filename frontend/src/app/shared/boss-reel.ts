import { Component } from '@angular/core';
import { TPipe } from '../i18n/i18n';
import { LazyVideo } from './lazy-video';
import { BOSS_SHOT } from './shots';

/** Les sept boss, une seconde chacun : le but de chaque territoire. Accueil et page Le jeu. */
@Component({
  selector: 'aof-boss-reel',
  imports: [TPipe, LazyVideo],
  template: `
    <h2>{{ boss.title | t }}</h2>
    <p>{{ boss.text | t }}</p>
    <video [aofLazyVideo]="'images/screens/' + boss.id + '.mp4'" [poster]="'images/screens/' + boss.id + '.jpg'"
      width="1280" height="720" [attr.aria-label]="boss.title | t"></video>`,
  styles: `
    :host { display: block; text-align: center; text-shadow: 0 0 6px var(--void), 0 1px 14px var(--void); }
    h2 { margin: 0 0 8px; font: 600 26px var(--f-display); }
    p { margin: 0 auto 20px; color: var(--ink-dim); font-size: 18px; }
    video { display: block; width: 100%; height: auto; border: 1px solid var(--rule-strong); border-radius: 12px; background: var(--hull); }
  `,
})
export class BossReel {
  protected readonly boss = BOSS_SHOT;
}
