import { z } from 'zod';
import type { TFunction } from 'i18next';

export const createLoginSchema = (t: TFunction) =>
  z.object({
    email: z
      .string()
      .trim()
      .min(1, t('validation:emailRequired'))
      .email(t('validation:invalidEmail')),
    password: z
      .string()
      .trim()
      .min(1, t('validation:passwordRequired'))
      .min(6, t('validation:passwordMinLength')),
  });

export type LoginFormData = z.infer<ReturnType<typeof createLoginSchema>>;
