import { SUPPORTED_LANGUAGES } from "./localization.constants";

export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[keyof typeof SUPPORTED_LANGUAGES];

export interface LanguageOptions{
    code : LanguageCode;
    label : string;
    nativeLabel : string;
}