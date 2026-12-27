import { Component } from '@angular/core';
import { TPipe } from '../../i18n/i18n';
import { TKey } from '../../i18n/fr';
import { Features } from '../../shared/features';

@Component({
  selector: 'aof-home',
  imports: [TPipe, Features],
  styles: [`.hero{padding:56px 20px 40px;text-align:center}.hero h1{margin:6px 0 14px;font:800 clamp(34px,7vw,68px)/1.05 var(--f-display)}.hero h1 b{color:var(--ember)}.hero .lede{margin:0 auto}h2.sec{text-align:center;font:600 26px var(--f-display);margin:0 0 20px}aof-features{margin-top:56px}.grid{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}`],
  template: `
    <section class="hero wrap">
      <p class="eyebrow">{{ 'home.eyebrow' | t }}</p>
      <h1>THE ANVIL <b>OF FATE</b></h1>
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
