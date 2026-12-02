import i18n from 'i18next';
import { initReactI18next } from 'react-i18next'; // it will connect i18next with React
import { getLocales } from 'expo-localization';

import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES,} from './localization.constants';
import { localizationStorage } from './localization.storage';
import type { LanguageCode } from './localization.types';

import enCommon from './locales/en/common.json';
import enAuth from './locales/en/auth.json';
import enValidation from './locales/en/validation.json';

import jaCommon from './locales/ja/common.json';
import jaAuth from './locales/ja/auth.json';
import jaValidation from './locales/ja/validation.json';

export const resources = {
  [SUPPORTED_LANGUAGES.ENGLISH]: {
    common: enCommon,
    auth: enAuth,
    validation: enValidation,
  },
  [SUPPORTED_LANGUAGES.JAPANESE]: {
    common: jaCommon,
    auth: jaAuth,
    validation: jaValidation,
  },
} as const;

const getDeviceLanguage = (): LanguageCode | null => {
  const deviceCode = getLocales()[0]?.languageCode;
  if (
    deviceCode &&
    Object.values(SUPPORTED_LANGUAGES).includes(deviceCode as LanguageCode)
  ) {
    return deviceCode as LanguageCode;
  }
  return null;
};

export const initializeLocalization = async (): Promise<void> => {
  const savedLanguage = await localizationStorage.getSavedLanguage();
  const initialLanguage =savedLanguage ?? getDeviceLanguage() ?? DEFAULT_LANGUAGE;

  await i18n.use(initReactI18next).init({
    resources,
    lng: initialLanguage,
    fallbackLng: DEFAULT_LANGUAGE,
    supportedLngs: Object.values(SUPPORTED_LANGUAGES),
    defaultNS: 'common',
    ns: ['common', 'auth', 'validation'],
    interpolation: {
      escapeValue: false,
    },
    returnNull: false,
    returnEmptyString: false,
  });
};

export const changeAppLanguage = async (
  language: LanguageCode,
): Promise<void> => {
  await i18n.changeLanguage(language);
  await localizationStorage.saveLanguage(language);
};

export default i18n;
