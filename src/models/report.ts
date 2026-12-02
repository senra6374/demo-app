import { Gender } from './patient';
import { SampleType } from './test';

export type ResultFlag = 'NORMAL' | 'HIGH' | 'LOW' | 'INFO';

export interface ReportParameterResult {
  parameterId: string;
  parameterName: string;
  measuredValue: string;
  numericValue?: number;
  unit: string;
  referenceText: string;
  referenceMin?: number;
  referenceMax?: number;
  flag: ResultFlag;
}

export interface TestReportSection {
  testId: string;
  testName: string;
  sampleType: SampleType;
  results: ReportParameterResult[];
}

export type ReportStatus = 'PENDING_VERIFICATION' | 'PUBLISHED';

export interface LabReport {
  id: string;
  reportNumber: string;
  appointmentId: string;
  bookingCode: string;
  patientId: string;
  patientSnapshot: {
    fullName: string;
    mrn: string;
    age: number;
    gender: Gender;
  };
  testNames: string[];
  status: ReportStatus;
  isVerified: boolean;
  verifiedByRole?: string;
  collectedAt: string;
  publishedAt?: string;
  sections: TestReportSection[];
  disclaimer: string;
  isDemoRecord: true;
}
