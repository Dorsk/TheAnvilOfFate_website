import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n, TPipe } from '../../i18n/i18n';
import { TKey } from '../../i18n/fr';
import { Features } from '../../shared/features';
import { LazyVideo } from '../../shared/lazy-video';

@Component({
  selector: 'aof-home',
  imports: [RouterLink, TPipe, Features, LazyVideo],
  styles: [`.hero{padding:56px 20px 40px;text-align:center}.reel{display:block;width:100%;height:auto;margin-top:34px;border:1px solid var(--rule-strong);border-radius:14px;box-shadow:0 0 60px #ff6a2a33}.hero h1{margin:6px 0 14px;font:800 clamp(34px,7vw,68px)/1.05 var(--f-display)}.hero h1 b{color:var(--ember)}.hero .lede{margin:0 auto 26px}.cta{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}h2.sec{text-align:center;font:600 26px var(--f-display);margin:40px 0 20px}`],
  template: `
    <section class="hero wrap">
      <p class="eyebrow">{{ 'home.eyebrow' | t }}</p>
      <h1>THE ANVIL <b>OF FATE</b></h1>
      <p class="lede">{{ 'home.lede' | t }}</p>
      <div class="cta">
        <a class="btn primary" [routerLink]="['/', i18n.lang(), 'game']">{{ 'home.cta.game' | t }}</a>
        <a class="btn" [routerLink]="['/', i18n.lang(), 'journal']">{{ 'home.cta.journal' | t }}</a>
      </div>
      <video class="reel" aofLazyVideo="images/screens/desert-iso.mp4" poster="images/screens/desert-iso.jpg"
        width="1280" height="720" [attr.aria-label]="'shot.horde.title' | t"></video>
    </section>
    <section class="wrap">
      <h2 class="sec">{{ 'home.action' | t }}</h2>
      <aof-features [skip]="1" />
    </section>
    <section class="wrap">
      <h2 class="sec">{{ 'home.pillars' | t }}</h2>
      <div class="grid">
        @for (p of pillars; track p.title) {
          <article class="card"><h3>{{ p.title | t }}</h3><p>{{ p.text | t }}</p></article>
        }
      </div>
    </section>`,
})
export class HomePage {
  protected readonly i18n = inject(I18n);
  protected readonly pillars: { title: TKey; text: TKey }[] = [
    { title: 'home.p1.title', text: 'home.p1.text' },
    { title: 'home.p2.title', text: 'home.p2.text' },
    { title: 'home.p3.title', text: 'home.p3.text' },
  ];
}
