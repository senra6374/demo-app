import { PaymentRecord } from '@/models/payment';

export interface IPaymentRepository {
  getPaymentsForPatient(patientId: string): Promise<PaymentRecord[]>;
  getPaymentByAppointment(appointmentId: string): Promise<PaymentRecord | null>;
}
