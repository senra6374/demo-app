import { SEED_REPORTS } from '@/data/mock/reports';
import { AppError } from '@/models/errors';
import { buildReportPdfHtml } from '@/services/pdfReportService';
import { assertReportAccessible, evaluateParameterFlag } from '@/services/reportService';

describe('reportService & pdfReportService', () => {
  it('evaluates Normal, High, Low, and Info flags strictly from reference ranges', () => {
    expect(evaluateParameterFlag(14.5, { referenceMin: 12, referenceMax: 17 })).toBe('NORMAL');
    expect(evaluateParameterFlag(18.2, { referenceMin: 12, referenceMax: 17 })).toBe('HIGH');
    expect(evaluateParameterFlag(10.8, { referenceMin: 12, referenceMax: 17 })).toBe('LOW');
    expect(evaluateParameterFlag(undefined, { referenceMin: 12, referenceMax: 17 })).toBe('INFO');
  });

  it('blocks access to reports pending pathologist verification', () => {
    const pendingReport = SEED_REPORTS.find((r) => r.status === 'PENDING_VERIFICATION')!;
    expect(() => assertReportAccessible(pendingReport)).toThrow(AppError);
  });

  it('generates clinical PDF HTML for verified published reports', () => {
    const published = SEED_REPORTS.find((r) => r.status === 'PUBLISHED')!;
    const html = buildReportPdfHtml(published);
    expect(html).toContain(published.reportNumber);
    expect(html).toContain(published.patientSnapshot.fullName);
    expect(html).toContain('FICTIONAL DEMO REPORT');
    expect(html).toContain('Hemoglobin (Hb)');
  });
});
