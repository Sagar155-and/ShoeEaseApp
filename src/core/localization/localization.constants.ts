export const SUPPORTED_LANGUAGES = {
    ENGLISH: 'en',
    JAPANESE: 'ja',
} as const;

export const DEFAULT_LANGUAGE = SUPPORTED_LANGUAGES.ENGLISH;

export const LANGUAGE_STORAGE_KEY = 'shoeease_language';

export const LANGUAGE_OPTIONS = [
    {
        code: SUPPORTED_LANGUAGES.ENGLISH,
        label: 'English',
        nativeLabel: 'English',
    },
    {
        code: SUPPORTED_LANGUAGES.JAPANESE,
        label: 'Japanese',
        nativeLabel: '日本語',
    },
] as const