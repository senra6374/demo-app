import { AppNotification } from '@/models/notification';

export interface INotificationRepository {
  getNotificationsForPatient(patientId: string): Promise<AppNotification[]>;
  markAsRead(notificationId: string): Promise<void>;
  markAllAsRead(patientId: string): Promise<void>;
}
