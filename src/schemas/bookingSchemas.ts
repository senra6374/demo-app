import { z } from 'zod';
import { phoneSchema } from './authSchemas';

export const bookingFormSchema = z
  .object({
    appointmentDate: z.string().min(1, 'Please select an appointment date.'),
    slotId: z.string().min(1, 'Please choose an available time slot.'),
    collectionMethod: z.enum(['CENTRE_VISIT', 'HOME_COLLECTION']),
    patientName: z.string().trim().min(2, 'Please enter the patient’s full name.'),
    patientPhone: phoneSchema,
    patientAge: z
      .string()
      .trim()
      .refine((v) => {
        const n = Number(v);
        return Number.isInteger(n) && n >= 1 && n <= 120;
      }, 'Please enter a valid age between 1 and 120.'),
    patientGender: z.enum(['MALE', 'FEMALE', 'OTHER']),
    collectionAddress: z.string().trim().optional(),
    notes: z.string().trim().max(240).optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.collectionMethod === 'HOME_COLLECTION' &&
      (!data.collectionAddress || data.collectionAddress.trim().length < 8)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['collectionAddress'],
        message: 'Please enter a complete street address for home sample collection.',
      });
    }
  });

export const checkoutPaymentSchema = z
  .object({
    method: z.enum(['UPI', 'CARD', 'CASH_AT_CENTRE']),
    upiId: z.string().trim().optional(),
    cardLast4: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.method === 'UPI') {
      if (!data.upiId || !/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(data.upiId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['upiId'],
          message: 'Please enter a valid demo UPI ID (e.g. patient@demoupi).',
        });
      }
    }
    if (data.method === 'CARD') {
      if (!data.cardLast4 || !/^\d{4}$/.test(data.cardLast4)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['cardLast4'],
          message: 'Please enter any 4 demo digits (e.g. 4242).',
        });
      }
    }
  });

export type BookingFormValues = z.infer<typeof bookingFormSchema>;
export type CheckoutPaymentFormValues = z.infer<typeof checkoutPaymentSchema>;
