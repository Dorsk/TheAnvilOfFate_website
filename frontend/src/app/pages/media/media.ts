import { Component, inject } from '@angular/core';
import { I18n, TPipe } from '../../i18n/i18n';
import { LazyVideo } from '../../shared/lazy-video';
import { BOSS_SHOT, ENTRANCES_SHOT, SHOTS, STILLS } from '../../shared/shots';

@Component({
  selector: 'aof-media',
  imports: [TPipe, LazyVideo],
  template: `
    <header class="wrap page-head">
      <p class="eyebrow">Anvil of Fate</p>
      <h1 class="page-title">{{ 'media.title' | t }}</h1>
      <p class="lede">{{ 'media.lede' | t }}</p>
    </header>
    <div class="wrap gallery">
      <figure class="wide">
        <img src="images/brand/artwork.webp" width="1672" height="941" [alt]="'media.artwork' | t" />
        <figcaption>
          <span>{{ 'media.artwork' | t }}</span>
          <span class="links">
            <a href="images/brand/artwork.jpg" download="anvil-of-fate-artwork.jpg">{{ 'media.artworkFile' | t }}</a>
            <a href="images/brand/logo.png" download="anvil-of-fate-logo.png">{{ 'media.logoFile' | t }}</a>
          </span>
        </figcaption>
      </figure>
      @for (shot of shots; track shot.id) {
        <figure>
          <video [aofLazyVideo]="'images/screens/' + shot.id + '.mp4'" [poster]="'images/screens/' + shot.id + '.jpg'"
            width="1280" height="720" [attr.aria-label]="shot.title | t"></video>
          <figcaption>
            <span>{{ shot.title | t }}</span>
            <span class="links">
              <a [href]="'images/screens/' + shot.id + '.jpg'" [download]="'anvil-of-fate-' + shot.id + '.jpg'">{{ 'media.image' | t }}</a>
              <a [href]="'images/screens/' + shot.id + '.mp4'" [download]="'anvil-of-fate-' + shot.id + '.mp4'">{{ 'media.video' | t }}</a>
            </span>
          </figcaption>
        </figure>
      }
      @for (still of stills; track still.id) {
        <figure>
          <img [src]="'images/screens/' + still.id + '.jpg'" width="1600" height="900" loading="lazy" [alt]="still.title | t" />
          <figcaption>
            <span>{{ still.title | t }}</span>
            <span class="links">
              <a [href]="'images/screens/' + still.id + '.jpg'" [download]="'anvil-of-fate-' + still.id + '.jpg'">{{ 'media.still' | t }}</a>
            </span>
          </figcaption>
        </figure>
      }
      <figure class="wide">
        <div class="intro">
          <h2>{{ 'galaxy.title' | t }}</h2>
          <p class="lede">{{ 'galaxy.lede' | t }}</p>
        </div>
        <img src="images/screens/galaxy.jpg" width="1600" height="900" loading="lazy" [alt]="'galaxy.title' | t" />
        <figcaption>
          <span>{{ 'galaxy.title' | t }}</span>
          <span class="links">
            <a href="images/screens/galaxy.jpg" download="anvil-of-fate-galaxy.jpg">{{ 'media.still' | t }}</a>
          </span>
        </figcaption>
      </figure>
    </div>`,
  styles: `
    .gallery { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 460px), 1fr)); }
    figure { margin: 0; border: 1px solid var(--rule); border-radius: 12px; overflow: hidden; background: var(--hull); }
    .wide { grid-column: 1 / -1; }
    .intro { padding: 22px 24px; }
    .intro h2 { margin: 0 0 8px; font: 800 clamp(22px, 3.5vw, 32px)/1.15 var(--f-display); letter-spacing: .02em; }
    video, img { display: block; width: 100%; height: auto; }
    figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; padding: 10px 14px; color: var(--ink-dim); }
    .links { display: flex; gap: 14px; }
  `,
})
export class MediaPage {
  protected readonly i18n = inject(I18n);
  protected readonly shots = [BOSS_SHOT, ENTRANCES_SHOT, ...SHOTS];
  protected readonly stills = STILLS;
}
