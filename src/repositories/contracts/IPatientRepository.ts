import { NotificationPreferences, Patient, UpdatePatientProfileInput } from '@/models/patient';

export interface IPatientRepository {
  getPatientById(patientId: string): Promise<Patient>;
  listDemoPatients(): Promise<Patient[]>;
  updateProfile(patientId: string, input: UpdatePatientProfileInput): Promise<Patient>;
  updateNotificationPreferences(
    patientId: string,
    prefs: NotificationPreferences
  ): Promise<Patient>;
}
