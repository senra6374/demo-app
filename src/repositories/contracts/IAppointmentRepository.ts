import {
  Appointment,
  CollectionMethod,
  CreateBookingInput,
  LabStage,
  TimeSlot,
} from '@/models/appointment';
import { PaymentRecord } from '@/models/payment';

export interface IAppointmentRepository {
  getAppointmentsForPatient(patientId: string): Promise<Appointment[]>;
  getAppointmentById(appointmentId: string): Promise<Appointment>;
  getAvailableSlots(params: {
    date: string;
    collectionMethod: CollectionMethod;
    patientId: string;
  }): Promise<TimeSlot[]>;
  createBooking(input: CreateBookingInput): Promise<{
    appointment: Appointment;
    payment: PaymentRecord;
  }>;
  cancelAppointment(appointmentId: string): Promise<Appointment>;
  advanceLabStageDemo(appointmentId: string, targetStage?: LabStage): Promise<Appointment>;
}
