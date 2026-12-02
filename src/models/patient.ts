export type Gender = 'MALE' | 'FEMALE' | 'OTHER';

export interface NotificationPreferences {
  appointmentUpdates: boolean;
  sampleTracking: boolean;
  reportReady: boolean;
  promotions: boolean;
}

export interface Patient {
  id: string;
  mrn: string;
  fullName: string;
  phone: string;
  email?: string;
  dateOfBirth: string; // YYYY-MM-DD
  gender: Gender;
  address?: string;
  city?: string;
  bloodGroup?: string;
  notificationPrefs: NotificationPreferences;
  isDemoRecord: true;
  createdAt: string;
  updatedAt: string;
}

export interface UpdatePatientProfileInput {
  fullName: string;
  email?: string;
  dateOfBirth: string;
  gender: Gender;
  address?: string;
  city?: string;
  bloodGroup?: string;
}
