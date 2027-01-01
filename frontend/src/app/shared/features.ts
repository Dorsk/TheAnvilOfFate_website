import { Component, inject, input } from '@angular/core';
import { I18n, TPipe } from '../i18n/i18n';
import { LazyVideo } from './lazy-video';
import { SHOTS } from './shots';

/** Le jeu en images : une boucle et une phrase par argument, en alternance. */
@Component({
  selector: 'aof-features',
  imports: [TPipe, LazyVideo],
  template: `
    @for (shot of shots; track shot.id) {
      <article class="feature">
        <video [aofLazyVideo]="'images/screens/' + shot.id + '.mp4'" [poster]="'images/screens/' + shot.id + '.webp'"
          width="960" height="540" [attr.aria-label]="shot.title | t"></video>
        <div>
          <h3 [class.alone]="!shot.text">{{ shot.title | t }}</h3>
          @if (shot.text) { <p>{{ shot.text | t }}</p> }
          @if ($first && downloadUrl()) {
            <a class="btn primary download" [href]="downloadUrl()" target="_blank" rel="noopener">{{ 'home.download' | t }}<small>{{ 'home.downloadDate' | t }}</small></a>
          }
        </div>
      </article>
    }`,
  styles: `
    :host { display: grid; gap: 40px; }
    /* Vidéo à gauche et texte à droite, puis l'inverse à chaque ligne. */
    .feature { display: grid; grid-template-columns: 1.7fr 1fr; gap: 28px; align-items: center; }
    .feature:nth-child(even) { grid-template-columns: 1fr 1.7fr; }
    .feature:nth-child(even) video { order: 2; }
    .feature > div { text-shadow: 0 0 6px var(--void), 0 1px 14px var(--void); }
    .btn { text-shadow: none; }
    video { display: block; width: 100%; height: auto; border: 1px solid var(--rule-strong); border-radius: 12px; background: var(--hull); }
    h3 { margin: 0 0 8px; font: 600 24px var(--f-display); }
    /* Un titre sans phrase tient seul face à la vidéo. */
    h3.alone { margin: 0; font-size: clamp(28px, 3.4vw, 44px); line-height: 1.15; text-wrap: balance; }
    p { margin: 0; color: var(--ink-dim); font-size: 18px; }
    .download { margin-top: 22px; font-size: 18px; padding: 14px 28px; text-align: center; }
    .download small { display: block; font-size: 13px; font-weight: 400; opacity: .85; }
    @media (max-width: 800px) {
      .feature, .feature:nth-child(even) { grid-template-columns: 1fr; gap: 12px; }
      .feature:nth-child(even) video { order: 0; }
    }
  `,
})
export class Features {
  /** Lien de la bêta : affiche le bouton sous le premier argument. */
  readonly downloadUrl = input('');
  protected readonly i18n = inject(I18n);
  protected readonly shots = SHOTS;
}
