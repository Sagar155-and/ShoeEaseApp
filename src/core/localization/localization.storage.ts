import AsyncStorage from '@react-native-async-storage/async-storage';

import { LANGUAGE_STORAGE_KEY,SUPPORTED_LANGUAGES,} from './localization.constants';

import type { LanguageCode } from './localization.types';

const isSupportedLanguage = (
  language: string,
): language is LanguageCode => {
  return Object.values(SUPPORTED_LANGUAGES).includes(
    language as LanguageCode,
  );
};

export const localizationStorage = {
  saveLanguage: async (language: LanguageCode): Promise<void> => {
    await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  },

  getSavedLanguage: async (): Promise<LanguageCode | null> => {
    const language = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);

    if (!language || !isSupportedLanguage(language)) {
      return null;
    }

    return language;
  },

  removeSavedLanguage: async (): Promise<void> => {
    await AsyncStorage.removeItem(LANGUAGE_STORAGE_KEY);
  },
};