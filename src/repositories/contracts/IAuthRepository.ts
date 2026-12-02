import { AuthSession, RegisterPatientInput, RequestOtpResult, VerifyOtpResult } from '@/models/auth';
import { Patient } from '@/models/patient';

export interface IAuthRepository {
  getSession(): Promise<AuthSession | null>;
  requestOtp(phone: string): Promise<RequestOtpResult>;
  verifyOtp(phone: string, otp: string): Promise<VerifyOtpResult>;
  registerPatient(input: RegisterPatientInput): Promise<{ session: AuthSession; patient: Patient }>;
  loginDemoPatient(patientId: string): Promise<{ session: AuthSession; patient: Patient }>;
  logout(): Promise<void>;
}
