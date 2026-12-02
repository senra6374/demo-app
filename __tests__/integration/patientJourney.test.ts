import AsyncStorage from '@react-native-async-storage/async-storage';
import { LAB_STAGE_ORDER } from '@/data/mock/labStages';
import { repositories } from '@/repositories';
import { buildReportPdfHtml } from '@/services/pdfReportService';
import { resetDemoDatabase } from '@/storage/seedManager';
import { getOffsetIsoDate } from '@/utils/formatters';

describe('Complete 17-step patient journey integration', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    await resetDemoDatabase({ clearAuth: true });
  });

  it('completes registration, catalogue browse, booking, simulated payment, 7-stage lab tracking, report gating, and PDF output', async () => {
    // 1. Verify initial demo dataset counts
    const categories = await repositories.catalogue.getCategories();
    const tests = await repositories.catalogue.getTests();
    const demoPatients = await repositories.patient.listDemoPatients();
    expect(categories).toHaveLength(7);
    expect(tests.length).toBeGreaterThanOrEqual(20);
    expect(demoPatients).toHaveLength(20);

    // 2. New phone OTP + Registration
    const newPhone = '9811223344';
    const otpReq = await repositories.auth.requestOtp(newPhone);
    expect(otpReq.patientExists).toBe(false);

    await expect(repositories.auth.verifyOtp(newPhone, '000000')).rejects.toThrow();

    const otpVerify = await repositories.auth.verifyOtp(newPhone, '123456');
    expect(otpVerify.status).toBe('REGISTRATION_REQUIRED');

    const { patient, session } = await repositories.auth.registerPatient({
      phone: newPhone,
      fullName: 'Test Patient Demo',
      dateOfBirth: '1993-04-12',
      gender: 'FEMALE',
      address: '101 Health Ave',
      city: 'Bengaluru',
    });
    expect(session.patientId).toBe(patient.id);

    // 3. Browse catalogue & pick 3 tests (triggers 10% bundle discount)
    const searched = await repositories.catalogue.getTests({ search: 'Thyroid' });
    expect(searched.length).toBeGreaterThanOrEqual(1);

    const selectedTestIds = ['test_cbc', 'test_hba1c', 'test_thyroid_profile'];
    const bookingDate = getOffsetIsoDate(1);
    const slots = await repositories.appointment.getAvailableSlots({
      date: bookingDate,
      collectionMethod: 'HOME_COLLECTION',
      patientId: patient.id,
    });
    const chosenSlot = slots.find((s) => s.isAvailable)!;

    // 4. Create booking + simulated payment
    const { appointment, payment } = await repositories.appointment.createBooking({
      patientId: patient.id,
      patientSnapshot: {
        fullName: patient.fullName,
        phone: patient.phone,
        age: 33,
        gender: patient.gender,
        address: patient.address,
      },
      testIds: selectedTestIds,
      appointmentDate: bookingDate,
      slotId: chosenSlot.id,
      slotLabel: chosenSlot.label,
      collectionMethod: 'HOME_COLLECTION',
      paymentMethod: 'UPI',
      paymentDetailsLabel: 'test@demoupi',
    });

    expect(payment.status).toBe('SIMULATED_PAID');
    expect(appointment.pricing.discountAmount).toBeGreaterThan(0);
    expect(appointment.currentLabStage).toBe('APPOINTMENT_CONFIRMED');

    // 5. Duplicate booking for same slot should fail
    await expect(
      repositories.appointment.createBooking({
        patientId: patient.id,
        patientSnapshot: appointment.patientSnapshot,
        testIds: ['test_cbc'],
        appointmentDate: bookingDate,
        slotId: chosenSlot.id,
        slotLabel: chosenSlot.label,
        collectionMethod: 'CENTRE_VISIT',
        paymentMethod: 'CASH_AT_CENTRE',
      })
    ).rejects.toThrow();

    // 6. Report must NOT be exposed before verification & publication
    await expect(repositories.report.getReportById(appointment.reportId!)).rejects.toThrow();

    // 7. Advance through all remaining 6 stages to REPORT_READY
    let latest = appointment;
    for (let i = 1; i < LAB_STAGE_ORDER.length; i += 1) {
      latest = await repositories.appointment.advanceLabStageDemo(latest.id);
      expect(latest.currentLabStage).toBe(LAB_STAGE_ORDER[i]);
    }
    expect(latest.status).toBe('COMPLETED');

    // 8. Verified report is now published and PDF HTML renders cleanly
    const publishedReport = await repositories.report.getReportById(latest.reportId!);
    expect(publishedReport.status).toBe('PUBLISHED');
    expect(publishedReport.isVerified).toBe(true);
    expect(publishedReport.sections).toHaveLength(3);

    const html = buildReportPdfHtml(publishedReport);
    expect(html).toContain(publishedReport.reportNumber);
    expect(html).toContain('Test Patient Demo');

    // 9. Logout clears active session
    await repositories.auth.logout();
    const afterLogout = await repositories.auth.getSession();
    expect(afterLogout).toBeNull();
  });
});
