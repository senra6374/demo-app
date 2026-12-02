export type NotificationCategory = 'APPOINTMENT' | 'LAB_STATUS' | 'REPORT' | 'CENTRE';

export interface AppNotification {
  id: string;
  patientId: string;
  title: string;
  body: string;
  category: NotificationCategory;
  relatedAppointmentId?: string;
  relatedReportId?: string;
  read: boolean;
  createdAt: string;
  isDemoRecord: true;
}

export interface CentreInfo {
  name: string;
  shortName: string;
  tagline: string;
  accreditation: string;
  address: string;
  city: string;
  phone: string;
  helpline: string;
  email: string;
  workingHours: string;
  sundayHours: string;
  homeCollectionHours: string;
  isDemoCentre: true;
}
