import { appConfig } from '@/config/appConfig';
import { AppError } from '@/models/errors';
import {
  NotificationPreferences,
  Patient,
  UpdatePatientProfileInput,
} from '@/models/patient';
import { IPatientRepository } from '@/repositories/contracts/IPatientRepository';
import {
  getStoredJson,
  setStoredJson,
  simulateLatency,
} from '@/storage/asyncStorageAdapter';
import { ensureDemoDataSeeded } from '@/storage/seedManager';
import { STORAGE_KEYS } from '@/storage/storageKeys';

export class MockPatientRepository implements IPatientRepository {
  async getPatientById(patientId: string): Promise<Patient> {
    await ensureDemoDataSeeded();
    await simulateLatency(100);
    const patients = (await getStoredJson<Patient[]>(STORAGE_KEYS.PATIENTS)) ?? [];
    const found = patients.find((p) => p.id === patientId);
    if (!found) {
      throw new AppError('NOT_FOUND', 'Patient profile not found.');
    }
    return found;
  }

  async listDemoPatients(): Promise<Patient[]> {
    await ensureDemoDataSeeded();
    return (await getStoredJson<Patient[]>(STORAGE_KEYS.PATIENTS)) ?? [];
  }

  async updateProfile(patientId: string, input: UpdatePatientProfileInput): Promise<Patient> {
    await ensureDemoDataSeeded();
    await simulateLatency(appConfig.SIMULATED_NETWORK_DELAY_MS);
    const patients = (await getStoredJson<Patient[]>(STORAGE_KEYS.PATIENTS)) ?? [];
    const index = patients.findIndex((p) => p.id === patientId);
    if (index < 0) {
      throw new AppError('NOT_FOUND', 'Patient profile not found.');
    }

    const updated: Patient = {
      ...patients[index],
      fullName: input.fullName.trim(),
      email: input.email?.trim() || undefined,
      dateOfBirth: input.dateOfBirth,
      gender: input.gender,
      bloodGroup: input.bloodGroup?.trim() || undefined,
      address: input.address?.trim() || undefined,
      city: input.city?.trim() || undefined,
      updatedAt: new Date().toISOString(),
    };

    const next = [...patients];
    next[index] = updated;
    await setStoredJson(STORAGE_KEYS.PATIENTS, next);
    return updated;
  }

  async updateNotificationPreferences(
    patientId: string,
    prefs: NotificationPreferences
  ): Promise<Patient> {
    await ensureDemoDataSeeded();
    await simulateLatency(120);
    const patients = (await getStoredJson<Patient[]>(STORAGE_KEYS.PATIENTS)) ?? [];
    const index = patients.findIndex((p) => p.id === patientId);
    if (index < 0) {
      throw new AppError('NOT_FOUND', 'Patient profile not found.');
    }

    const updated: Patient = {
      ...patients[index],
      notificationPrefs: prefs,
      updatedAt: new Date().toISOString(),
    };
    const next = [...patients];
    next[index] = updated;
    await setStoredJson(STORAGE_KEYS.PATIENTS, next);
    return updated;
  }
}
