import { z } from 'zod';

export const phoneSchema = z
  .string()
  .trim()
  .transform((val) => val.replace(/\D/g, '').slice(-10))
  .refine((val) => /^[6-9]\d{9}$/.test(val) || /^\d{10}$/.test(val), {
    message: 'Please enter a valid 10-digit mobile number.',
  });

export const loginPhoneSchema = z.object({
  phone: phoneSchema,
});

export const otpSchema = z.object({
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Please enter the 6-digit verification code.'),
});

export const registerPatientSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter at least 2 characters for your name.').max(80),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .optional()
    .or(z.literal('')),
  dateOfBirth: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Please use YYYY-MM-DD format (e.g. 1992-08-14).')
    .refine((val) => {
      const date = new Date(val);
      return !Number.isNaN(date.getTime()) && date <= new Date();
    }, 'Please enter a valid date of birth in the past.'),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
  address: z.string().trim().max(200).optional().or(z.literal('')),
  city: z.string().trim().max(60).optional().or(z.literal('')),
});

export type LoginPhoneFormValues = z.infer<typeof loginPhoneSchema>;
export type OtpFormValues = z.infer<typeof otpSchema>;
export type RegisterPatientFormValues = z.infer<typeof registerPatientSchema>;
