import { AppNotification } from '@/models/notification';
import { INotificationRepository } from '@/repositories/contracts/INotificationRepository';
import {
  getStoredJson,
  setStoredJson,
  simulateLatency,
} from '@/storage/asyncStorageAdapter';
import { ensureDemoDataSeeded } from '@/storage/seedManager';
import { STORAGE_KEYS } from '@/storage/storageKeys';

export class MockNotificationRepository implements INotificationRepository {
  async getNotificationsForPatient(patientId: string): Promise<AppNotification[]> {
    await ensureDemoDataSeeded();
    await simulateLatency(90);
    const all = (await getStoredJson<AppNotification[]>(STORAGE_KEYS.NOTIFICATIONS)) ?? [];
    return all
      .filter((n) => n.patientId === patientId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async markAsRead(notificationId: string): Promise<void> {
    await ensureDemoDataSeeded();
    const all = (await getStoredJson<AppNotification[]>(STORAGE_KEYS.NOTIFICATIONS)) ?? [];
    const next = all.map((n) => (n.id === notificationId ? { ...n, read: true } : n));
    await setStoredJson(STORAGE_KEYS.NOTIFICATIONS, next);
  }

  async markAllAsRead(patientId: string): Promise<void> {
    await ensureDemoDataSeeded();
    const all = (await getStoredJson<AppNotification[]>(STORAGE_KEYS.NOTIFICATIONS)) ?? [];
    const next = all.map((n) => (n.patientId === patientId ? { ...n, read: true } : n));
    await setStoredJson(STORAGE_KEYS.NOTIFICATIONS, next);
  }
}
