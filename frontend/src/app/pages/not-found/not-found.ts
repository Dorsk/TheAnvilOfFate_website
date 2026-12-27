import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n, TPipe } from '../../i18n/i18n';

@Component({
  selector: 'aof-not-found',
  imports: [RouterLink, TPipe],
  template: `
    <header class="wrap page-head">
      <h1 class="page-title">{{ 'notfound.title' | t }}</h1>
      <a class="btn primary" [routerLink]="['/', i18n.lang()]">{{ 'notfound.back' | t }}</a>
    </header>`,
})
export class NotFoundPage {
  protected readonly i18n = inject(I18n);
}
