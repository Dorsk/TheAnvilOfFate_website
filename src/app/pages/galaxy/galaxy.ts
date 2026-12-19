import { Component, inject } from '@angular/core';
import { I18n, TPipe } from '../../i18n/i18n';

@Component({
  selector: 'aof-galaxy',
  imports: [TPipe],
  template: `
    <header class="wrap page-head">
      <p class="eyebrow">The Anvil of Fate</p>
      <h1 class="page-title">{{ 'galaxy.title' | t }}</h1>
      <p class="lede">{{ 'galaxy.lede' | t }}</p>
    </header>
    <div class="wrap"><img src="images/screens/galaxy.jpg" width="1600" height="900" [alt]="'galaxy.title' | t" style="display:block;width:100%;height:auto;border:1px solid var(--rule-strong);border-radius:12px" /></div>`,
})
export class GalaxyPage {
  protected readonly i18n = inject(I18n);
}
