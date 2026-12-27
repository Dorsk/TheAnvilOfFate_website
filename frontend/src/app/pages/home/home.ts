import { Component } from '@angular/core';
import { TPipe } from '../../i18n/i18n';
import { TKey } from '../../i18n/fr';
import { Features } from '../../shared/features';

@Component({
  selector: 'aof-home',
  imports: [TPipe, Features],
  styles: [`.hero{padding:28px 20px 40px;text-align:center}.hero h1{margin:0 0 22px}.hero h1 img{display:block;width:100%;height:auto;border:1px solid var(--rule);border-radius:12px}.hero .lede{margin:0 auto}h2.sec{text-align:center;font:600 26px var(--f-display);margin:0 0 20px}aof-features{margin-top:56px}.grid{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}`],
  template: `
    <section class="hero wrap">
      <h1><img src="images/brand/artwork.webp" width="1672" height="941" fetchpriority="high" alt="The Anvil of Fate" /></h1>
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
    <section class="wrap">
      <aof-features [downloadUrl]="downloadUrl" />
    </section>`,
})
export class HomePage {
  /** Zip de la bêta, hébergé sur Google Drive (à remplacer à chaque nouvelle version). */
  protected readonly downloadUrl = 'https://drive.google.com/uc?export=download&id=1lyp7bgTK220jaQFA_D7SeboQTaKT3Rc6';
  protected readonly pillars: { title: TKey; text: TKey }[] = [
    { title: 'home.p1.title', text: 'home.p1.text' },
    { title: 'home.p2.title', text: 'home.p2.text' },
    { title: 'home.p3.title', text: 'home.p3.text' },
  ];
}
