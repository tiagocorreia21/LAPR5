import { Injectable, PLATFORM_ID, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';
import { translations, TranslationKey } from './translations';

export type Language = 'PT' | 'EN' | 'ES';

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  private currentLanguageSubject = new BehaviorSubject<Language>('PT');
  public currentLanguage$ = this.currentLanguageSubject.asObservable();

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    // Load saved language from localStorage (only in browser)
    if (isPlatformBrowser(this.platformId)) {
      const savedLanguage = localStorage.getItem('selectedLanguage') as Language;
      if (savedLanguage && ['PT', 'EN', 'ES'].includes(savedLanguage)) {
        this.currentLanguageSubject.next(savedLanguage);
      }
    }
  }

  getCurrentLanguage(): Language {
    return this.currentLanguageSubject.value;
  }

  setLanguage(language: Language): void {
    this.currentLanguageSubject.next(language);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('selectedLanguage', language);
    }
    console.log('Language changed to:', language); // Debug log
  }

  translate(key: TranslationKey): string {
    const currentLang = this.getCurrentLanguage();
    return translations[currentLang][key] || key;
  }

  t(key: TranslationKey): string {
    return this.translate(key);
  }
}
