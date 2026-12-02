import { LAB_STAGE_META, LAB_STAGE_ORDER } from '@/data/mock/labStages';
import { REPORT_DISCLAIMER } from '@/data/mock/reports';
import { Appointment, LabStage } from '@/models/appointment';
import { AppError } from '@/models/errors';
import { Patient } from '@/models/patient';
import { LabReport, TestReportSection } from '@/models/report';
import { DiagnosticTest } from '@/models/test';
import { generateId, generateReportNumber } from '@/utils/idGenerator';
import { buildSimulatedResultForParameter } from './reportService';

export function getNextLabStage(current: LabStage): LabStage | null {
  const idx = LAB_STAGE_ORDER.indexOf(current);
  if (idx < 0 || idx >= LAB_STAGE_ORDER.length - 1) return null;
  return LAB_STAGE_ORDER[idx + 1];
}

export function canCancelAppointment(appointment: Appointment): boolean {
  if (appointment.status !== 'UPCOMING') return false;
  const idx = LAB_STAGE_ORDER.indexOf(appointment.currentLabStage);
  // Allow patient cancellation only before physical sample collection
  return idx < LAB_STAGE_ORDER.indexOf('SAMPLE_COLLECTED');
}

export function advanceAppointmentTimeline(
  appointment: Appointment,
  targetStage: LabStage,
  nowIso = new Date().toISOString()
): Appointment {
  if (appointment.status === 'CANCELLED') {
    throw new AppError('INVALID_OPERATION', 'Cancelled appointments cannot progress in the lab.');
  }

  const targetIdx = LAB_STAGE_ORDER.indexOf(targetStage);
  if (targetIdx < 0) {
    throw new AppError('VALIDATION_ERROR', `Unknown lab stage: ${targetStage}`);
  }

  const updatedTimeline = LAB_STAGE_ORDER.map((stage, idx) => {
    const existing = appointment.labTimeline.find((item) => item.stage === stage);
    if (idx <= targetIdx) {
      return {
        stage,
        label: LAB_STAGE_META[stage].label,
        description: LAB_STAGE_META[stage].description,
        completed: true,
        timestamp: existing?.timestamp ?? nowIso,
      };
    }
    return {
      stage,
      label: LAB_STAGE_META[stage].label,
      description: LAB_STAGE_META[stage].description,
      completed: false,
      timestamp: undefined,
    };
  });

  const isComplete = targetStage === 'REPORT_READY';

  return {
    ...appointment,
    currentLabStage: targetStage,
    status: isComplete ? 'COMPLETED' : 'UPCOMING',
    labTimeline: updatedTimeline,
    updatedAt: nowIso,
  };
}

/**
 * Generates or finalizes a verified demo LabReport when an appointment reaches REPORT_READY.
 */
export function buildPublishedReportForAppointment(params: {
  appointment: Appointment;
  patient: Patient;
  tests: DiagnosticTest[];
  existingReport?: LabReport;
  nowIso?: string;
}): LabReport {
  const { appointment, patient, tests, existingReport } = params;
  const nowIso = params.nowIso ?? new Date().toISOString();

  const sections: TestReportSection[] = tests.map((test, testIdx) => ({
    testId: test.id,
    testName: test.name,
    sampleType: test.sampleType,
    results: test.parameters.map((param, paramIdx) =>
      buildSimulatedResultForParameter(param, testIdx * 7 + paramIdx + 1)
    ),
  }));

  const collectedStage = appointment.labTimeline.find((s) => s.stage === 'SAMPLE_COLLECTED');

  return {
    id: existingReport?.id ?? appointment.reportId ?? generateId('rpt'),
    reportNumber: existingReport?.reportNumber ?? generateReportNumber(),
    appointmentId: appointment.id,
    bookingCode: appointment.bookingCode,
    patientId: patient.id,
    patientSnapshot: {
      fullName: appointment.patientSnapshot.fullName,
      mrn: patient.mrn,
      age: appointment.patientSnapshot.age,
      gender: appointment.patientSnapshot.gender,
    },
    testNames: appointment.testSnapshots.map((t) => t.name),
    status: 'PUBLISHED',
    isVerified: true,
    verifiedByRole: 'Dr. Kavitha Rao, MD Pathology (Demo Signatory)',
    collectedAt: collectedStage?.timestamp ?? appointment.createdAt,
    publishedAt: nowIso,
    sections,
    disclaimer: REPORT_DISCLAIMER,
    isDemoRecord: true,
  };
}
