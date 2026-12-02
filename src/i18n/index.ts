import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import i18next from 'i18next';
import { I18nManager } from 'react-native';
import { initReactI18next } from 'react-i18next';

import ar from './locales/ar.json';
import en from './locales/en.json';
import es from './locales/es.json';
import fr from './locales/fr.json';
import ru from './locales/ru.json';
import tr from './locales/tr.json';

export const SUPPORTED_LANGUAGES = ['en', 'tr', 'ar', 'ru', 'fr', 'es'] as const;
export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];
export const LANGUAGE_STORAGE_KEY = 'app_language';

function isSupported(code: string | null | undefined): code is AppLanguage {
  return !!code && (SUPPORTED_LANGUAGES as readonly string[]).includes(code);
}

function deviceLanguage(): AppLanguage {
  const code = getLocales()[0]?.languageCode;
  return isSupported(code) ? code : 'en';
}

// Çeviri dosyaları Flutter'dan aynen alındı: {param} biçimi kullanıyor,
// bu yüzden i18next interpolation ayarı tek süslü paranteze çevrildi.
const i18n = i18next;

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    tr: { translation: tr },
    ar: { translation: ar },
    ru: { translation: ru },
    fr: { translation: fr },
    es: { translation: es },
  },
  lng: deviceLanguage(),
  fallbackLng: 'en',
  interpolation: { prefix: '{', suffix: '}', escapeValue: false },
  returnNull: false,
});

/** Kayıtlı dil varsa uygular; uygulama açılışında bir kez çağrılır. */
export async function loadSavedLanguage(): Promise<AppLanguage> {
  const saved = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
  const lang = isSupported(saved) ? saved : deviceLanguage();
  await i18n.changeLanguage(lang);
  applyDirection(lang);
  return lang;
}

export async function setLanguage(lang: AppLanguage): Promise<void> {
  await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
  await i18n.changeLanguage(lang);
  applyDirection(lang);
}

// RTL (Arapça): I18nManager değişikliği uygulama yeniden başlatılınca tam etkili olur.
function applyDirection(lang: AppLanguage) {
  const rtl = lang === 'ar';
  if (I18nManager.isRTL !== rtl) {
    I18nManager.allowRTL(rtl);
    I18nManager.forceRTL(rtl);
  }
}

export default i18n;
