import { z } from 'zod';
import type { TFunction } from 'i18next';

export const createSignupSchema = (t: TFunction) =>
  z
    .object({
      fullName: z
        .string()
        .trim()
        .min(3, t('validation:fullNameMinLength')),
      email: z
        .string()
        .trim()
        .min(1, t('validation:emailRequired'))
        .email(t('validation:invalidEmailMessage')),
      phone: z
        .string()
        .trim()
        .min(10, t('validation:phoneMinLength')),
      password: z
        .string()
        .min(8, t('validation:passwordMin8')),
      confirmPassword: z
        .string()
        .min(1, t('validation:passwordRequired')),
      acceptedTerms: z
        .boolean()
        .refine((val) => val === true, {
          message: t('validation:termsRequiredMessage'),
        }),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t('validation:passwordMismatchMessage'),
      path: ['confirmPassword'],
    });

export type SignupFormData = z.infer<ReturnType<typeof createSignupSchema>>;
