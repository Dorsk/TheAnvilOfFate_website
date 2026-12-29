import { Component, signal } from '@angular/core';
import { TPipe } from '../../i18n/i18n';
import { TKey } from '../../i18n/fr';
import { Features } from '../../shared/features';
import { LazyVideo } from '../../shared/lazy-video';
import { BOSS_SHOT } from '../../shared/shots';

@Component({
  selector: 'aof-home',
  imports: [TPipe, Features, LazyVideo],
  host: { '(window:scroll)': 'updateScroll()', '(window:resize)': 'updateScroll()' },
  styles: `
    /* L'illustration commence sous le menu, pour ne pas couper le titre doré. */
    :host { --top: 40px; --art-h: min(56.28vw, calc(100vh - var(--top))); }
    .art { position: fixed; inset: var(--top) 0 0; z-index: -1; margin: 0; overflow: hidden; pointer-events: none; }
    .art img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: 50% 0; }
    .art i { position: absolute; inset: 0; background: linear-gradient(transparent 55%, var(--void) 97%); }
    .hero { padding: calc(var(--art-h) - 160px) 20px 40px; text-align: center; }
    .hero .eyebrow, .hero .lede { text-shadow: 0 0 6px var(--void), 0 1px 14px var(--void); }
    .hero .lede { margin: 0 auto; color: var(--ink); }
    h2.sec { text-align: center; font: 600 26px var(--f-display); margin: 0 0 20px; }
    aof-features { margin-top: 56px; }
    .boss { margin-top: 56px; text-align: center; text-shadow: 0 0 6px var(--void), 0 1px 14px var(--void); }
    .boss h2.sec { margin-bottom: 8px; }
    .boss p { margin: 0 auto 20px; color: var(--ink-dim); font-size: 18px; }
    .boss video { display: block; width: 100%; height: auto; border: 1px solid var(--rule-strong); border-radius: 12px; background: var(--hull); }
    .grid { grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
    .card { background: #131821cc; }
    /* Téléphone : illustration entière en largeur, jamais recadrée. */
    @media (max-width: 800px) {
      :host { --top: 54px; }
      .art { bottom: auto; height: 56.28vw; mask-image: linear-gradient(#000 70%, transparent); }
      .art i { display: none; }
      .hero { padding-top: calc(56.28vw + 8px); }
    }
  `,
  template: `
    <h1 class="art">
      <img src="images/brand/artwork.webp" width="1672" height="941" fetchpriority="high" alt="Anvil of Fate" [style.opacity]="1 - scrolled() * (1 - backdropOpacity)" />
      <i [style.opacity]="1 - scrolled()"></i>
    </h1>
    <section class="hero wrap">
      <p class="eyebrow">{{ 'home.eyebrow' | t }}</p>
      <p class="lede">{{ 'home.lede' | t }}</p>
    </section>
    <section class="wrap">
      <h2 class="sec">{{ 'home.pillars' | t }}</h2>
      <div class="grid">
        @for (p of pillars; track p.title) {
          <article class="card"><h3>{{ p.title | t }}</h3><p>{{ p.text | t }}</p></article>
        }
      </div>
    </section>
    <section class="wrap boss">
      <h2 class="sec">{{ boss.title | t }}</h2>
      <p>{{ boss.text | t }}</p>
      <video [aofLazyVideo]="'images/screens/' + boss.id + '.mp4'" [poster]="'images/screens/' + boss.id + '.jpg'"
        width="1280" height="720" [attr.aria-label]="boss.title | t"></video>
    </section>
    <section class="wrap">
      <aof-features [downloadUrl]="downloadUrl" />
    </section>`,
})
export class HomePage {
  /** Intensité de l'illustration une fois la page défilée. */
  protected readonly backdropOpacity = 0.1;
  /** De 0 (haut de page) à 1 (70 % d'un écran défilé). */
  protected readonly scrolled = signal(0);

  /** Zip de la bêta, hébergé sur Google Drive (à remplacer à chaque nouvelle version). */
  protected readonly downloadUrl = 'https://drive.google.com/uc?export=download&id=1lyp7bgTK220jaQFA_D7SeboQTaKT3Rc6';
  protected readonly boss = BOSS_SHOT;
  protected readonly pillars: { title: TKey; text: TKey }[] = [
    { title: 'home.p3.title', text: 'home.p3.text' },
    { title: 'home.p2.title', text: 'home.p2.text' },
    { title: 'home.p1.title', text: 'home.p1.text' },
  ];

  protected updateScroll(): void {
    this.scrolled.set(Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.7))));
  }
}
