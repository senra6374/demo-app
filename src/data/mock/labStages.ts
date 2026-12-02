import { LabStage, LabStageHistoryItem } from '@/models/appointment';

export const LAB_STAGE_ORDER: LabStage[] = [
  'APPOINTMENT_CONFIRMED',
  'SAMPLE_COLLECTION_PENDING',
  'SAMPLE_COLLECTED',
  'SAMPLE_RECEIVED_IN_LAB',
  'TEST_PROCESSING',
  'REPORT_VERIFICATION',
  'REPORT_READY',
];

export const LAB_STAGE_META: Record<LabStage, { label: string; description: string }> = {
  APPOINTMENT_CONFIRMED: {
    label: 'Booking Confirmed',
    description: 'Your appointment date and time slot are reserved.',
  },
  SAMPLE_COLLECTION_PENDING: {
    label: 'Collection Scheduled',
    description: 'Our collection team is ready for your visit or home pickup.',
  },
  SAMPLE_COLLECTED: {
    label: 'Sample Collected',
    description: 'Your sample has been collected and labeled safely.',
  },
  SAMPLE_RECEIVED_IN_LAB: {
    label: 'Received at Lab',
    description: 'Your sample has reached ClarityLab’s own testing facility.',
  },
  TEST_PROCESSING: {
    label: 'Testing in Progress',
    description: 'Your sample is currently being tested in our lab.',
  },
  REPORT_VERIFICATION: {
    label: 'Pathologist Review',
    description: 'A pathologist is reviewing your results for accuracy.',
  },
  REPORT_READY: {
    label: 'Report Ready',
    description: 'Your verified report is ready to view and download.',
  },
};

export function buildLabTimeline(
  currentStage: LabStage,
  baseTimestampIso: string
): LabStageHistoryItem[] {
  const currentIdx = LAB_STAGE_ORDER.indexOf(currentStage);
  const baseMs = new Date(baseTimestampIso).getTime();

  return LAB_STAGE_ORDER.map((stage, idx) => {
    const completed = idx <= currentIdx;
    const stageTime = completed ? new Date(baseMs + idx * 45 * 60 * 1000).toISOString() : undefined;
    return {
      stage,
      label: LAB_STAGE_META[stage].label,
      description: LAB_STAGE_META[stage].description,
      completed,
      timestamp: stageTime,
    };
  });
}
