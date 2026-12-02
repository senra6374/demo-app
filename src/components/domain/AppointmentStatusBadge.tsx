import React from 'react';
import { AppointmentStatus, LabStage } from '@/models/appointment';
import { PaymentStatus } from '@/models/payment';
import { LAB_STAGE_META } from '@/data/mock/labStages';
import { Badge, BadgeTone } from '@/components/ui/Badge';

const APPOINTMENT_STATUS_MAP: Record<AppointmentStatus, { label: string; tone: BadgeTone }> = {
  UPCOMING: { label: 'Upcoming', tone: 'blue' },
  COMPLETED: { label: 'Completed', tone: 'success' },
  CANCELLED: { label: 'Cancelled', tone: 'danger' },
};

const PAYMENT_STATUS_MAP: Record<PaymentStatus, { label: string; tone: BadgeTone }> = {
  SIMULATED_PAID: { label: 'Paid (Demo)', tone: 'success' },
  PAY_AT_CENTRE: { label: 'Pay at Centre', tone: 'warning' },
  REFUND_SIMULATED: { label: 'Refunded (Demo)', tone: 'neutral' },
};

export function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  const cfg = APPOINTMENT_STATUS_MAP[status];
  return <Badge label={cfg.label} tone={cfg.tone} />;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const cfg = PAYMENT_STATUS_MAP[status];
  return <Badge label={cfg.label} tone={cfg.tone} />;
}

export function LabStageBadge({ stage }: { stage: LabStage }) {
  const meta = LAB_STAGE_META[stage];
  const tone: BadgeTone = stage === 'REPORT_READY' ? 'success' : 'teal';
  return <Badge label={meta.label} tone={tone} />;
}
