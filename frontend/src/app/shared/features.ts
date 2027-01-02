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
            <div class="downloads">
              <a class="btn primary download" [href]="downloadUrl()" target="_blank" rel="noopener">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.5 10.5 4.5v7H3zM11.5 4.35 21 3v8.5h-9.5zM3 12.5h7.5v7L3 18.5zM11.5 12.5H21V21l-9.5-1.35z"/></svg>
                <span>{{ 'home.download' | t }}<small>{{ 'home.downloadDate' | t }}</small></span>
              </a>
              <a class="btn primary download" [href]="androidUrl()" target="_blank" rel="noopener">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9h12v8.5a1 1 0 0 1-1 1h-1V22a1.25 1.25 0 0 1-2.5 0v-3.500h-3V22A1.25 1.25 0 0 1 8 22v-3.500H7a1 1 0 0 1-1-1zM3.750 9A1.25 1.25 0 0 1 5 10.250v5a1.25 1.25 0 0 1-2.500 0v-5A1.25 1.25 0 0 1 3.750 9zm16.500 0a1.25 1.25 0 0 1 1.250 1.250v5a1.25 1.25 0 0 1-2.500 0v-5A1.25 1.25 0 0 1 20.250 9zM15.100 2.900l1.100-1.600-.600-.400-1.200 1.700a6.500 6.500 0 0 0-4.800 0L8.400.900l-.6.400 1.100 1.600A5.700 5.700 0 0 0 6 8h12a5.700 5.700 0 0 0-2.900-5.100zM9.500 6a.800.800 0 1 1 0-1.600.800.800 0 0 1 0 1.600zm5 0a.800.800 0 1 1 0-1.600.800.800 0 0 1 0 1.600z"/></svg>
                <span>{{ 'home.downloadAndroid' | t }}<small>{{ 'home.downloadDate' | t }}</small></span>
              </a>
            </div>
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
    /* Windows et Android à la même taille, côte à côte ou l'un sous l'autre. */
    .downloads { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; max-width: 560px; margin-top: 22px; }
    .download { display: flex; align-items: center; justify-content: center; gap: 14px; font-size: 18px; padding: 14px 24px; text-align: center; }
    .download svg { flex: none; width: 28px; height: 28px; fill: currentColor; }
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
  readonly androidUrl = input('');
  protected readonly i18n = inject(I18n);
  protected readonly shots = SHOTS;
}
