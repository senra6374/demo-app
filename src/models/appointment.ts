import { Gender } from './patient';
import { SampleType } from './test';
import { PricingBreakdown } from './cart';
import { PaymentMethod, PaymentStatus } from './payment';

export type CollectionMethod = 'CENTRE_VISIT' | 'HOME_COLLECTION';

export type AppointmentStatus = 'UPCOMING' | 'COMPLETED' | 'CANCELLED';

export type LabStage =
  | 'APPOINTMENT_CONFIRMED'
  | 'SAMPLE_COLLECTION_PENDING'
  | 'SAMPLE_COLLECTED'
  | 'SAMPLE_RECEIVED_IN_LAB'
  | 'TEST_PROCESSING'
  | 'REPORT_VERIFICATION'
  | 'REPORT_READY';

export interface LabStageHistoryItem {
  stage: LabStage;
  label: string;
  description: string;
  completed: boolean;
  timestamp?: string;
}

export interface TimeSlot {
  id: string;
  label: string;
  period: 'MORNING' | 'AFTERNOON' | 'EVENING';
  startHour: number;
  capacity: number;
  bookedCount: number;
  remaining: number;
  isAvailable: boolean;
  alreadyBookedByPatient: boolean;
}

export interface AppointmentPatientSnapshot {
  fullName: string;
  phone: string;
  age: number;
  gender: Gender;
  address?: string;
}

export interface AppointmentTestSnapshot {
  id: string;
  code: string;
  name: string;
  price: number;
  sampleType: SampleType;
}

export interface Appointment {
  id: string;
  bookingCode: string;
  patientId: string;
  patientSnapshot: AppointmentPatientSnapshot;
  testIds: string[];
  testSnapshots: AppointmentTestSnapshot[];
  appointmentDate: string; // YYYY-MM-DD
  slotId: string;
  slotLabel: string;
  collectionMethod: CollectionMethod;
  status: AppointmentStatus;
  currentLabStage: LabStage;
  labTimeline: LabStageHistoryItem[];
  pricing: PricingBreakdown;
  paymentId: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  reportId?: string;
  notes?: string;
  isDemoRecord: true;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBookingInput {
  patientId: string;
  patientSnapshot: AppointmentPatientSnapshot;
  testIds: string[];
  appointmentDate: string;
  slotId: string;
  slotLabel: string;
  collectionMethod: CollectionMethod;
  paymentMethod: PaymentMethod;
  paymentDetailsLabel?: string;
  notes?: string;
}
