import { LabReport } from '@/models/report';

export interface IReportRepository {
  getReportsForPatient(patientId: string): Promise<LabReport[]>;
  getReportById(reportId: string): Promise<LabReport>;
  getReportMetadataById(reportId: string): Promise<LabReport>;
}
