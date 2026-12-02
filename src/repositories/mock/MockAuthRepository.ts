import { appConfig } from '@/config/appConfig';
import { AuthSession, RegisterPatientInput, RequestOtpResult, VerifyOtpResult } from '@/models/auth';
import { AppError } from '@/models/errors';
import { Patient } from '@/models/patient';
import { IAuthRepository } from '@/repositories/contracts/IAuthRepository';
import {
  getStoredJson,
  removeStoredKey,
  setStoredJson,
  simulateLatency,
} from '@/storage/asyncStorageAdapter';
import { ensureDemoDataSeeded } from '@/storage/seedManager';
import { STORAGE_KEYS } from '@/storage/storageKeys';
import { generateId, generateMrn } from '@/utils/idGenerator';

function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, '').slice(-10);
}

export class MockAuthRepository implements IAuthRepository {
  async getSession(): Promise<AuthSession | null> {
    await ensureDemoDataSeeded();
    return getStoredJson<AuthSession>(STORAGE_KEYS.AUTH_SESSION);
  }

  async requestOtp(phone: string): Promise<RequestOtpResult> {
    await ensureDemoDataSeeded();
    await simulateLatency(appConfig.SIMULATED_NETWORK_DELAY_MS);
    const normalized = normalizePhone(phone);
    if (normalized.length !== 10) {
      throw new AppError('VALIDATION_ERROR', 'Please enter a valid 10-digit mobile number.');
    }

    const patients = (await getStoredJson<Patient[]>(STORAGE_KEYS.PATIENTS)) ?? [];
    const exists = patients.some((p) => normalizePhone(p.phone) === normalized);

    return {
      phone: normalized,
      patientExists: exists,
      demoOtpHint: appConfig.DEMO_OTP_CODE,
      expiresInSeconds: 300,
    };
  }

  async verifyOtp(phone: string, otp: string): Promise<VerifyOtpResult> {
    await ensureDemoDataSeeded();
    await simulateLatency(appConfig.SIMULATED_NETWORK_DELAY_MS);
    const normalized = normalizePhone(phone);

    if (otp.trim() !== appConfig.DEMO_OTP_CODE) {
      throw new AppError(
        'AUTH_ERROR',
        `The OTP doesn't match. Please check it and try again (demo code: ${appConfig.DEMO_OTP_CODE}).`
      );
    }

    const patients = (await getStoredJson<Patient[]>(STORAGE_KEYS.PATIENTS)) ?? [];
    const existing = patients.find((p) => normalizePhone(p.phone) === normalized);

    if (!existing) {
      return {
        status: 'REGISTRATION_REQUIRED',
        phone: normalized,
      };
    }

    const session: AuthSession = {
      patientId: existing.id,
      phone: normalized,
      token: `demo-jwt-${existing.id}-${Date.now()}`,
      isDemoSession: true,
      authenticatedAt: new Date().toISOString(),
    };

    await setStoredJson(STORAGE_KEYS.AUTH_SESSION, session);
    return {
      status: 'AUTHENTICATED',
      session,
      phone: normalized,
    };
  }

  async registerPatient(
    input: RegisterPatientInput
  ): Promise<{ session: AuthSession; patient: Patient }> {
    await ensureDemoDataSeeded();
    await simulateLatency(appConfig.SIMULATED_NETWORK_DELAY_MS);

    const normalized = normalizePhone(input.phone);
    const patients = (await getStoredJson<Patient[]>(STORAGE_KEYS.PATIENTS)) ?? [];
    const duplicate = patients.find((p) => normalizePhone(p.phone) === normalized);
    if (duplicate) {
      throw new AppError('VALIDATION_ERROR', 'A patient account with this mobile number already exists.');
    }

    const nowIso = new Date().toISOString();
    const newPatient: Patient = {
      id: generateId('pat'),
      mrn: generateMrn(1000 + patients.length + 1),
      fullName: input.fullName.trim(),
      phone: normalized,
      email: input.email?.trim() || undefined,
      dateOfBirth: input.dateOfBirth,
      gender: input.gender,
      address: input.address?.trim() || undefined,
      city: input.city?.trim() || 'Bengaluru',
      notificationPrefs: {
        appointmentUpdates: true,
        sampleTracking: true,
        reportReady: true,
        promotions: false,
      },
      isDemoRecord: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    await setStoredJson(STORAGE_KEYS.PATIENTS, [newPatient, ...patients]);

    const session: AuthSession = {
      patientId: newPatient.id,
      phone: normalized,
      token: `demo-jwt-${newPatient.id}-${Date.now()}`,
      isDemoSession: true,
      authenticatedAt: nowIso,
    };
    await setStoredJson(STORAGE_KEYS.AUTH_SESSION, session);

    return { session, patient: newPatient };
  }

  async loginDemoPatient(patientId: string): Promise<{ session: AuthSession; patient: Patient }> {
    await ensureDemoDataSeeded();
    await simulateLatency(120);
    const patients = (await getStoredJson<Patient[]>(STORAGE_KEYS.PATIENTS)) ?? [];
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) {
      throw new AppError('NOT_FOUND', 'Selected demo patient not found.');
    }

    const session: AuthSession = {
      patientId: patient.id,
      phone: patient.phone,
      token: `demo-jwt-${patient.id}-${Date.now()}`,
      isDemoSession: true,
      authenticatedAt: new Date().toISOString(),
    };
    await setStoredJson(STORAGE_KEYS.AUTH_SESSION, session);
    return { session, patient };
  }

  async logout(): Promise<void> {
    await removeStoredKey(STORAGE_KEYS.AUTH_SESSION);
  }
}
