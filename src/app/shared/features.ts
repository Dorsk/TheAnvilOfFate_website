import { Component, computed, inject, input } from '@angular/core';
import { I18n, TPipe } from '../i18n/i18n';
import { LazyVideo } from './lazy-video';
import { SHOTS } from './shots';

/** Le jeu en images : une boucle et une phrase par argument, en alternance. */
@Component({
  selector: 'aof-features',
  imports: [TPipe, LazyVideo],
  template: `
    @for (shot of shots(); track shot.id) {
      <article class="feature">
        <video [aofLazyVideo]="'images/screens/' + shot.id + '.mp4'" [poster]="'images/screens/' + shot.id + '.jpg'"
          width="1280" height="720" [attr.aria-label]="shot.title | t"></video>
        <div>
          <h3>{{ shot.title | t }}</h3>
          <p>{{ shot.text | t }}</p>
        </div>
      </article>
    }`,
  styles: `
    :host { display: grid; gap: 40px; }
    .feature { display: grid; grid-template-columns: 1.7fr 1fr; gap: 28px; align-items: center; }
    .feature:nth-child(even) { grid-template-columns: 1fr 1.7fr; }
    .feature:nth-child(even) video { order: 2; }
    video { display: block; width: 100%; height: auto; border: 1px solid var(--rule-strong); border-radius: 12px; background: var(--hull); }
    h3 { margin: 0 0 8px; font: 600 24px var(--f-display); }
    p { margin: 0; color: var(--ink-dim); font-size: 18px; }
    @media (max-width: 800px) {
      .feature, .feature:nth-child(even) { grid-template-columns: 1fr; gap: 12px; }
      .feature:nth-child(even) video { order: 0; }
    }
  `,
})
export class Features {
  protected readonly i18n = inject(I18n);
  /** Nombre de séquences à passer (déjà montrées plus haut sur la page). */
  readonly skip = input(0);
  protected readonly shots = computed(() => SHOTS.slice(this.skip()));
}
