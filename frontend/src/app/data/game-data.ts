import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface Character {
  id: string;
  name: string;
  cost: number;
  weapon: string;
  stats: string;
  trait: string;
  summary: string;
  accent: string;
  image?: string;
}
type Localized = Record<'fr' | 'en', string>;
export interface Weapon {
  name: Localized;
  owner: Localized | null;
  price: number;
  support: Localized;
  supportPrice: number;
  evolution: Localized;
  effect: Localized;
}
export interface JournalVersion { version: string; title: string; date: string; html: string; untranslated?: boolean; }

/** Données générées par « npm run data » (public/data/*.json), chargées une seule fois. */
@Injectable({ providedIn: 'root' })
export class GameDataService {
  private readonly http = inject(HttpClient);
  readonly characters = signal<Character[] | null>(null);
  readonly weapons = signal<Weapon[] | null>(null);
  readonly journal = signal<JournalVersion[] | null>(null);
  readonly journalEn = signal<JournalVersion[] | null>(null);
  readonly failed = signal(false);

  constructor() {
    this.http.get<Character[]>('data/characters.json').subscribe({
      next: v => this.characters.set(v),
      error: () => this.failed.set(true),
    });
    this.http.get<Weapon[]>('data/weapons.json').subscribe({
      next: v => this.weapons.set(v),
      error: () => this.failed.set(true),
    });
    this.http.get<JournalVersion[]>('data/journal.json').subscribe({
      next: v => this.journal.set(v),
      error: () => this.failed.set(true),
    });
    this.http.get<JournalVersion[]>('data/journal.en.json').subscribe({
      next: v => this.journalEn.set(v),
      error: () => this.failed.set(true),
    });
  }

  latest(): JournalVersion | null {
    return this.journal()?.[0] ?? null;
  }
}
