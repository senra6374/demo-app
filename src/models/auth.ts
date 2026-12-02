import { Gender } from './patient';

export interface AuthSession {
  patientId: string;
  phone: string;
  token: string;
  isDemoSession: boolean;
  authenticatedAt: string;
}

export interface RequestOtpResult {
  phone: string;
  patientExists: boolean;
  demoOtpHint: string;
  expiresInSeconds: number;
}

export interface VerifyOtpResult {
  status: 'AUTHENTICATED' | 'REGISTRATION_REQUIRED';
  session?: AuthSession;
  phone: string;
}

export interface RegisterPatientInput {
  phone: string;
  fullName: string;
  email?: string;
  dateOfBirth: string;
  gender: Gender;
  address?: string;
  city?: string;
}
