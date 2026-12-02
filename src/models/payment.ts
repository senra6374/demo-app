export type PaymentMethod = 'UPI' | 'CARD' | 'CASH_AT_CENTRE';

export type PaymentStatus = 'SIMULATED_PAID' | 'PAY_AT_CENTRE' | 'REFUND_SIMULATED';

export interface PaymentRecord {
  id: string;
  appointmentId: string;
  patientId: string;
  amount: number;
  method: PaymentMethod;
  methodDetail?: string;
  status: PaymentStatus;
  transactionRef: string;
  disclaimer: string;
  paidAt: string;
  isDemoRecord: true;
}
