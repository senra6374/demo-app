import { AppError } from '@/models/errors';
import { LabReport } from '@/models/report';
import { IReportRepository } from '@/repositories/contracts/IReportRepository';
import { assertReportAccessible } from '@/services/reportService';
import { getStoredJson, simulateLatency } from '@/storage/asyncStorageAdapter';
import { ensureDemoDataSeeded } from '@/storage/seedManager';
import { STORAGE_KEYS } from '@/storage/storageKeys';

export class MockReportRepository implements IReportRepository {
  async getReportsForPatient(patientId: string): Promise<LabReport[]> {
    await ensureDemoDataSeeded();
    await simulateLatency(120);
    const all = (await getStoredJson<LabReport[]>(STORAGE_KEYS.REPORTS)) ?? [];
    return all
      .filter((r) => r.patientId === patientId)
      .map((r) =>
        // Never leak unverified parameter results in list queries
        r.status === 'PUBLISHED' && r.isVerified ? r : { ...r, sections: [] }
      )
      .sort(
        (a, b) =>
          new Date(b.publishedAt ?? b.collectedAt).getTime() -
          new Date(a.publishedAt ?? a.collectedAt).getTime()
      );
  }

  async getReportById(reportId: string): Promise<LabReport> {
    await ensureDemoDataSeeded();
    await simulateLatency(100);
    const all = (await getStoredJson<LabReport[]>(STORAGE_KEYS.REPORTS)) ?? [];
    const found = all.find((r) => r.id === reportId);
    return assertReportAccessible(found);
  }

  async getReportMetadataById(reportId: string): Promise<LabReport> {
    await ensureDemoDataSeeded();
    await simulateLatency(90);
    const all = (await getStoredJson<LabReport[]>(STORAGE_KEYS.REPORTS)) ?? [];
    const found = all.find((r) => r.id === reportId);
    if (!found) {
      throw new AppError('NOT_FOUND', 'Laboratory report not found.');
    }
    if (found.status !== 'PUBLISHED' || !found.isVerified) {
      return { ...found, sections: [] };
    }
    return found;
  }
}
