import { Component, ViewEncapsulation, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { I18n, TPipe } from '../../i18n/i18n';

@Component({
  selector: 'aof-credits',
  imports: [TPipe],
  encapsulation: ViewEncapsulation.None,
  template: `
    <header class="wrap page-head">
      <p class="eyebrow">The Anvil of Fate</p>
      <h1 class="page-title">{{ 'credits.title' | t }}</h1>
      <p class="lede">{{ 'credits.lede' | t }}</p>
    </header>
    @if (i18n.lang() === 'en') { <p class="wrap note">{{ 'common.frenchOnly' | t }}</p> }
    <div class="wrap journal-body" [innerHTML]="html()"></div>`,
})
export class CreditsPage {
  protected readonly i18n = inject(I18n);
  protected readonly html = signal('');
  constructor() {
    inject(HttpClient).get<{ html: string }>('data/credits.json').subscribe({ next: v => this.html.set(v.html) });
  }
}
