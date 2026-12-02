import { PaymentRecord } from '@/models/payment';
import { IPaymentRepository } from '@/repositories/contracts/IPaymentRepository';
import { getStoredJson, simulateLatency } from '@/storage/asyncStorageAdapter';
import { ensureDemoDataSeeded } from '@/storage/seedManager';
import { STORAGE_KEYS } from '@/storage/storageKeys';

export class MockPaymentRepository implements IPaymentRepository {
  async getPaymentsForPatient(patientId: string): Promise<PaymentRecord[]> {
    await ensureDemoDataSeeded();
    await simulateLatency(100);
    const all = (await getStoredJson<PaymentRecord[]>(STORAGE_KEYS.PAYMENTS)) ?? [];
    return all.filter((p) => p.patientId === patientId);
  }

  async getPaymentByAppointment(appointmentId: string): Promise<PaymentRecord | null> {
    await ensureDemoDataSeeded();
    const all = (await getStoredJson<PaymentRecord[]>(STORAGE_KEYS.PAYMENTS)) ?? [];
    return all.find((p) => p.appointmentId === appointmentId) ?? null;
  }
}
