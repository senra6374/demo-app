import { loginPhoneSchema, otpSchema, registerPatientSchema } from '@/schemas/authSchemas';
import { bookingFormSchema, checkoutPaymentSchema } from '@/schemas/bookingSchemas';

describe('Zod validation schemas', () => {
  it('validates login phone and OTP schemas', () => {
    expect(loginPhoneSchema.safeParse({ phone: '9876543210' }).success).toBe(true);
    expect(loginPhoneSchema.safeParse({ phone: '12345' }).success).toBe(false);
    expect(otpSchema.safeParse({ otp: '123456' }).success).toBe(true);
    expect(otpSchema.safeParse({ otp: '12ab' }).success).toBe(false);
  });

  it('requires street address when home collection is chosen', () => {
    const missingAddress = bookingFormSchema.safeParse({
      appointmentDate: '2026-12-05',
      slotId: 'slot_0800',
      collectionMethod: 'HOME_COLLECTION',
      patientName: 'Aarav Sharma',
      patientPhone: '9876543210',
      patientAge: '35',
      patientGender: 'MALE',
      collectionAddress: '',
    });
    expect(missingAddress.success).toBe(false);

    const validCentre = bookingFormSchema.safeParse({
      appointmentDate: '2026-12-05',
      slotId: 'slot_0800',
      collectionMethod: 'CENTRE_VISIT',
      patientName: 'Aarav Sharma',
      patientPhone: '9876543210',
      patientAge: '35',
      patientGender: 'MALE',
    });
    expect(validCentre.success).toBe(true);
  });

  it('validates patient registration and simulated checkout inputs', () => {
    expect(
      registerPatientSchema.safeParse({
        fullName: 'Priya Nair',
        dateOfBirth: '1990-05-12',
        gender: 'FEMALE',
        email: 'priya@example.com',
      }).success
    ).toBe(true);

    expect(
      checkoutPaymentSchema.safeParse({ method: 'UPI', upiId: 'user@demoupi' }).success
    ).toBe(true);
    expect(checkoutPaymentSchema.safeParse({ method: 'UPI', upiId: 'bad-upi' }).success).toBe(
      false
    );
  });
});
