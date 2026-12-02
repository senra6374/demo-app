import { appConfig } from '@/config/appConfig';
import { buildLabTimeline } from '@/data/mock/labStages';
import { REPORT_DISCLAIMER } from '@/data/mock/reports';
import {
  Appointment,
  CollectionMethod,
  CreateBookingInput,
  LabStage,
  TimeSlot,
} from '@/models/appointment';
import { AppError } from '@/models/errors';
import { AppNotification } from '@/models/notification';
import { Patient } from '@/models/patient';
import { PaymentRecord } from '@/models/payment';
import { LabReport } from '@/models/report';
import { DiagnosticTest } from '@/models/test';
import { IAppointmentRepository } from '@/repositories/contracts/IAppointmentRepository';
import {
  advanceAppointmentTimeline,
  buildPublishedReportForAppointment,
  canCancelAppointment,
  getNextLabStage,
} from '@/services/labWorkflowService';
import { calculatePricingBreakdown } from '@/services/pricingService';
import {
  assertSlotAvailableForBooking,
  computeSlotAvailability,
} from '@/services/slotService';
import {
  getStoredJson,
  setStoredJson,
  simulateLatency,
} from '@/storage/asyncStorageAdapter';
import { ensureDemoDataSeeded } from '@/storage/seedManager';
import { STORAGE_KEYS } from '@/storage/storageKeys';
import {
  generateBookingCode,
  generateDemoTxnRef,
  generateId,
  generateReportNumber,
} from '@/utils/idGenerator';

export class MockAppointmentRepository implements IAppointmentRepository {
  async getAppointmentsForPatient(patientId: string): Promise<Appointment[]> {
    await ensureDemoDataSeeded();
    await simulateLatency(130);
    const all = (await getStoredJson<Appointment[]>(STORAGE_KEYS.APPOINTMENTS)) ?? [];
    return all
      .filter((a) => a.patientId === patientId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getAppointmentById(appointmentId: string): Promise<Appointment> {
    await ensureDemoDataSeeded();
    await simulateLatency(100);
    const all = (await getStoredJson<Appointment[]>(STORAGE_KEYS.APPOINTMENTS)) ?? [];
    const found = all.find((a) => a.id === appointmentId);
    if (!found) {
      throw new AppError('NOT_FOUND', 'Appointment record not found.');
    }
    return found;
  }

  async getAvailableSlots(params: {
    date: string;
    collectionMethod: CollectionMethod;
    patientId: string;
  }): Promise<TimeSlot[]> {
    await ensureDemoDataSeeded();
    await simulateLatency(100);
    const existingAppointments =
      (await getStoredJson<Appointment[]>(STORAGE_KEYS.APPOINTMENTS)) ?? [];

    return computeSlotAvailability({
      date: params.date,
      collectionMethod: params.collectionMethod,
      patientId: params.patientId,
      existingAppointments,
    });
  }

  async createBooking(
    input: CreateBookingInput
  ): Promise<{ appointment: Appointment; payment: PaymentRecord }> {
    await ensureDemoDataSeeded();
    await simulateLatency(appConfig.SIMULATED_NETWORK_DELAY_MS + 150);

    if (input.testIds.length === 0) {
      throw new AppError('VALIDATION_ERROR', 'Please select at least one diagnostic test.');
    }

    const [allTests, allAppointments, allPayments, allReports, allNotifications, allPatients] =
      await Promise.all([
        getStoredJson<DiagnosticTest[]>(STORAGE_KEYS.TESTS),
        getStoredJson<Appointment[]>(STORAGE_KEYS.APPOINTMENTS),
        getStoredJson<PaymentRecord[]>(STORAGE_KEYS.PAYMENTS),
        getStoredJson<LabReport[]>(STORAGE_KEYS.REPORTS),
        getStoredJson<AppNotification[]>(STORAGE_KEYS.NOTIFICATIONS),
        getStoredJson<Patient[]>(STORAGE_KEYS.PATIENTS),
      ]);

    const tests = (allTests ?? []).filter((t) => input.testIds.includes(t.id));
    if (tests.length === 0) {
      throw new AppError('VALIDATION_ERROR', 'Selected diagnostic tests could not be found.');
    }

    const appointments = allAppointments ?? [];
    assertSlotAvailableForBooking({
      date: input.appointmentDate,
      slotId: input.slotId,
      collectionMethod: input.collectionMethod,
      patientId: input.patientId,
      existingAppointments: appointments,
    });

    const pricing = calculatePricingBreakdown(tests, input.collectionMethod);
    const nowIso = new Date().toISOString();
    const appointmentId = generateId('apt');
    const bookingCode = generateBookingCode();
    const paymentId = generateId('pay');
    const reportId = generateId('rpt');

    const paymentStatus =
      input.paymentMethod === 'CASH_AT_CENTRE' ? 'PAY_AT_CENTRE' : 'SIMULATED_PAID';

    const payment: PaymentRecord = {
      id: paymentId,
      appointmentId,
      patientId: input.patientId,
      amount: pricing.totalAmount,
      method: input.paymentMethod,
      methodDetail: input.paymentDetailsLabel,
      status: paymentStatus,
      transactionRef: generateDemoTxnRef(),
      disclaimer:
        'Simulated MVP payment record for demonstration only. No real financial transaction occurred.',
      paidAt: nowIso,
      isDemoRecord: true,
    };

    const patient = (allPatients ?? []).find((p) => p.id === input.patientId);
    const pendingReport: LabReport = {
      id: reportId,
      reportNumber: generateReportNumber(),
      appointmentId,
      bookingCode,
      patientId: input.patientId,
      patientSnapshot: {
        fullName: input.patientSnapshot.fullName,
        mrn: patient?.mrn ?? 'CLB-MRN-DEMO',
        age: input.patientSnapshot.age,
        gender: input.patientSnapshot.gender,
      },
      testNames: tests.map((t) => t.name),
      status: 'PENDING_VERIFICATION',
      isVerified: false,
      collectedAt: nowIso,
      sections: [],
      disclaimer: REPORT_DISCLAIMER,
      isDemoRecord: true,
    };

    const appointment: Appointment = {
      id: appointmentId,
      bookingCode,
      patientId: input.patientId,
      patientSnapshot: input.patientSnapshot,
      testIds: tests.map((t) => t.id),
      testSnapshots: tests.map((t) => ({
        id: t.id,
        code: t.code,
        name: t.name,
        price: t.price,
        sampleType: t.sampleType,
      })),
      appointmentDate: input.appointmentDate,
      slotId: input.slotId,
      slotLabel: input.slotLabel,
      collectionMethod: input.collectionMethod,
      status: 'UPCOMING',
      currentLabStage: 'APPOINTMENT_CONFIRMED',
      labTimeline: buildLabTimeline('APPOINTMENT_CONFIRMED', nowIso),
      pricing,
      paymentId,
      paymentMethod: input.paymentMethod,
      paymentStatus,
      reportId,
      notes: input.notes,
      isDemoRecord: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const notification: AppNotification = {
      id: generateId('notif'),
      patientId: input.patientId,
      title: `Appointment Confirmed: ${bookingCode}`,
      body: `${tests.length} test(s) scheduled on ${input.appointmentDate} (${input.slotLabel}).`,
      category: 'APPOINTMENT',
      relatedAppointmentId: appointmentId,
      read: false,
      createdAt: nowIso,
      isDemoRecord: true,
    };

    await Promise.all([
      setStoredJson(STORAGE_KEYS.APPOINTMENTS, [appointment, ...appointments]),
      setStoredJson(STORAGE_KEYS.PAYMENTS, [payment, ...(allPayments ?? [])]),
      setStoredJson(STORAGE_KEYS.REPORTS, [pendingReport, ...(allReports ?? [])]),
      setStoredJson(STORAGE_KEYS.NOTIFICATIONS, [notification, ...(allNotifications ?? [])]),
    ]);

    return { appointment, payment };
  }

  async cancelAppointment(appointmentId: string): Promise<Appointment> {
    await ensureDemoDataSeeded();
    await simulateLatency(160);

    const [allAppointments, allPayments, allNotifications] = await Promise.all([
      getStoredJson<Appointment[]>(STORAGE_KEYS.APPOINTMENTS),
      getStoredJson<PaymentRecord[]>(STORAGE_KEYS.PAYMENTS),
      getStoredJson<AppNotification[]>(STORAGE_KEYS.NOTIFICATIONS),
    ]);

    const appointments = allAppointments ?? [];
    const idx = appointments.findIndex((a) => a.id === appointmentId);
    if (idx < 0) {
      throw new AppError('NOT_FOUND', 'Appointment not found.');
    }

    const current = appointments[idx];
    if (!canCancelAppointment(current)) {
      throw new AppError(
        'INVALID_OPERATION',
        'Appointments cannot be cancelled once the sample has been collected.'
      );
    }

    const nowIso = new Date().toISOString();
    const updatedPaymentStatus =
      current.paymentStatus === 'SIMULATED_PAID' ? 'REFUND_SIMULATED' : current.paymentStatus;

    const updated: Appointment = {
      ...current,
      status: 'CANCELLED',
      paymentStatus: updatedPaymentStatus,
      updatedAt: nowIso,
    };

    const nextAppointments = [...appointments];
    nextAppointments[idx] = updated;

    const nextPayments = (allPayments ?? []).map((p) =>
      p.id === current.paymentId ? { ...p, status: updatedPaymentStatus } : p
    );

    const notif: AppNotification = {
      id: generateId('notif'),
      patientId: current.patientId,
      title: `Appointment Cancelled: ${current.bookingCode}`,
      body:
        updatedPaymentStatus === 'REFUND_SIMULATED'
          ? 'Your appointment was cancelled and a simulated refund was recorded.'
          : 'Your appointment slot has been released.',
      category: 'APPOINTMENT',
      relatedAppointmentId: current.id,
      read: false,
      createdAt: nowIso,
      isDemoRecord: true,
    };

    await Promise.all([
      setStoredJson(STORAGE_KEYS.APPOINTMENTS, nextAppointments),
      setStoredJson(STORAGE_KEYS.PAYMENTS, nextPayments),
      setStoredJson(STORAGE_KEYS.NOTIFICATIONS, [notif, ...(allNotifications ?? [])]),
    ]);

    return updated;
  }

  async advanceLabStageDemo(
    appointmentId: string,
    targetStage?: LabStage
  ): Promise<Appointment> {
    await ensureDemoDataSeeded();
    await simulateLatency(140);

    const [allAppointments, allPatients, allTests, allReports, allNotifications] =
      await Promise.all([
        getStoredJson<Appointment[]>(STORAGE_KEYS.APPOINTMENTS),
        getStoredJson<Patient[]>(STORAGE_KEYS.PATIENTS),
        getStoredJson<DiagnosticTest[]>(STORAGE_KEYS.TESTS),
        getStoredJson<LabReport[]>(STORAGE_KEYS.REPORTS),
        getStoredJson<AppNotification[]>(STORAGE_KEYS.NOTIFICATIONS),
      ]);

    const appointments = allAppointments ?? [];
    const idx = appointments.findIndex((a) => a.id === appointmentId);
    if (idx < 0) {
      throw new AppError('NOT_FOUND', 'Appointment not found.');
    }

    const current = appointments[idx];
    const nextStage = targetStage ?? getNextLabStage(current.currentLabStage);
    if (!nextStage) {
      return current;
    }

    const nowIso = new Date().toISOString();
    let updatedAppointment = advanceAppointmentTimeline(current, nextStage, nowIso);
    let reports = allReports ?? [];

    if (nextStage === 'REPORT_READY') {
      const patient = (allPatients ?? []).find((p) => p.id === current.patientId);
      const tests = (allTests ?? []).filter((t) => current.testIds.includes(t.id));
      const existingReport = reports.find(
        (r) => r.id === current.reportId || r.appointmentId === current.id
      );

      if (patient) {
        const publishedReport = buildPublishedReportForAppointment({
          appointment: updatedAppointment,
          patient,
          tests,
          existingReport,
          nowIso,
        });
        updatedAppointment = {
          ...updatedAppointment,
          reportId: publishedReport.id,
        };
        const existingIdx = reports.findIndex((r) => r.id === publishedReport.id);
        if (existingIdx >= 0) {
          reports = [...reports];
          reports[existingIdx] = publishedReport;
        } else {
          reports = [publishedReport, ...reports];
        }
      }
    }

    const nextAppointments = [...appointments];
    nextAppointments[idx] = updatedAppointment;

    const stageLabel =
      updatedAppointment.labTimeline.find((s) => s.stage === nextStage)?.label ?? nextStage;

    const notif: AppNotification = {
      id: generateId('notif'),
      patientId: current.patientId,
      title:
        nextStage === 'REPORT_READY'
          ? `Report Ready: ${current.bookingCode}`
          : `Lab Update: ${stageLabel}`,
      body:
        nextStage === 'REPORT_READY'
          ? 'Your laboratory report has been verified and published. Tap to view or download PDF.'
          : `Booking ${current.bookingCode} moved to "${stageLabel}" (Demo Simulation).`,
      category: nextStage === 'REPORT_READY' ? 'REPORT' : 'LAB_STATUS',
      relatedAppointmentId: current.id,
      relatedReportId: updatedAppointment.reportId,
      read: false,
      createdAt: nowIso,
      isDemoRecord: true,
    };

    await Promise.all([
      setStoredJson(STORAGE_KEYS.APPOINTMENTS, nextAppointments),
      setStoredJson(STORAGE_KEYS.REPORTS, reports),
      setStoredJson(STORAGE_KEYS.NOTIFICATIONS, [notif, ...(allNotifications ?? [])]),
    ]);

    return updatedAppointment;
  }
}
