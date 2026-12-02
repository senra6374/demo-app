import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { DEMO_CENTRE_INFO } from '@/data/mock/centreInfo';
import { LabReport, ResultFlag } from '@/models/report';
import { formatDateTimeDisplay } from '@/utils/formatters';
import { assertReportAccessible } from './reportService';

function flagBadgeHtml(flag: ResultFlag): string {
  switch (flag) {
    case 'HIGH':
      return '<span style="background:#FEF2F2;color:#DC2626;padding:2px 8px;border-radius:12px;font-weight:700;font-size:11px;">HIGH</span>';
    case 'LOW':
      return '<span style="background:#FFFBEB;color:#D97706;padding:2px 8px;border-radius:12px;font-weight:700;font-size:11px;">LOW</span>';
    case 'NORMAL':
      return '<span style="background:#ECFDF5;color:#059669;padding:2px 8px;border-radius:12px;font-weight:700;font-size:11px;">NORMAL</span>';
    default:
      return '<span style="background:#F0F9FF;color:#0284C7;padding:2px 8px;border-radius:12px;font-weight:700;font-size:11px;">INFO</span>';
  }
}

export function buildReportPdfHtml(report: LabReport): string {
  const verifiedReport = assertReportAccessible(report);

  const sectionsHtml = verifiedReport.sections
    .map(
      (section) => `
      <div style="margin-top:18px;border:1px solid #E2E8F0;border-radius:10px;overflow:hidden;">
        <div style="background:#F8FAFC;padding:10px 14px;border-bottom:1px solid #E2E8F0;">
          <strong style="color:#0F4C81;font-size:14px;">${section.testName}</strong>
          <span style="float:right;color:#64748B;font-size:12px;">Sample: ${section.sampleType}</span>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:12px;">
          <thead>
            <tr style="background:#FFFFFF;border-bottom:1px solid #E2E8F0;color:#64748B;text-align:left;">
              <th style="padding:8px 12px;">Test Parameter</th>
              <th style="padding:8px 12px;">Result</th>
              <th style="padding:8px 12px;">Unit</th>
              <th style="padding:8px 12px;">Reference Range</th>
              <th style="padding:8px 12px;">Indicator</th>
            </tr>
          </thead>
          <tbody>
            ${section.results
              .map(
                (r) => `
              <tr style="border-bottom:1px solid #F1F5F9;">
                <td style="padding:9px 12px;color:#0F172A;font-weight:500;">${r.parameterName}</td>
                <td style="padding:9px 12px;color:#0F172A;font-weight:700;">${r.measuredValue}</td>
                <td style="padding:9px 12px;color:#475569;">${r.unit || '—'}</td>
                <td style="padding:9px 12px;color:#475569;">${r.referenceText}</td>
                <td style="padding:9px 12px;">${flagBadgeHtml(r.flag)}</td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>`
    )
    .join('');

  return `<!DOCTYPE html>
  <html>
    <head>
      <meta charset="utf-8" />
      <title>Laboratory Report ${verifiedReport.reportNumber}</title>
    </head>
    <body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;padding:24px;color:#0F172A;background:#FFFFFF;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #0F4C81;padding-bottom:14px;">
        <div>
          <div style="font-size:20px;font-weight:800;color:#0F4C81;">${DEMO_CENTRE_INFO.name}</div>
          <div style="font-size:12px;color:#0D9488;font-weight:600;margin-top:2px;">${DEMO_CENTRE_INFO.tagline}</div>
          <div style="font-size:11px;color:#64748B;margin-top:4px;">${DEMO_CENTRE_INFO.address}, ${DEMO_CENTRE_INFO.city}</div>
        </div>
        <div style="text-align:right;">
          <div style="background:#EFF6FF;color:#0F4C81;padding:4px 10px;border-radius:6px;font-size:11px;font-weight:700;">FICTIONAL DEMO REPORT</div>
          <div style="font-size:12px;color:#334155;margin-top:6px;"><strong>Report #:</strong> ${verifiedReport.reportNumber}</div>
          <div style="font-size:12px;color:#334155;"><strong>Booking #:</strong> ${verifiedReport.bookingCode}</div>
        </div>
      </div>

      <div style="margin-top:14px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:12px 14px;display:flex;justify-content:space-between;font-size:12px;">
        <div>
          <div><strong>Patient Name:</strong> ${verifiedReport.patientSnapshot.fullName}</div>
          <div style="margin-top:4px;"><strong>MRN:</strong> ${verifiedReport.patientSnapshot.mrn}</div>
        </div>
        <div>
          <div><strong>Age / Gender:</strong> ${verifiedReport.patientSnapshot.age} yrs / ${verifiedReport.patientSnapshot.gender}</div>
          <div style="margin-top:4px;"><strong>Published:</strong> ${formatDateTimeDisplay(verifiedReport.publishedAt)}</div>
        </div>
      </div>

      ${sectionsHtml}

      <div style="margin-top:20px;padding:12px;background:#FFFBEB;border:1px solid #FDE68A;border-radius:8px;font-size:11px;color:#92400E;">
        ${verifiedReport.disclaimer}
      </div>

      <div style="margin-top:24px;display:flex;justify-content:space-between;align-items:center;border-top:1px solid #E2E8F0;padding-top:12px;font-size:11px;color:#64748B;">
        <div>Electronically Verified (Demo): <strong style="color:#0F172A;">${verifiedReport.verifiedByRole ?? 'ClarityLab Pathologist'}</strong></div>
        <div>Generated by ClarityLab Patient App (MVP)</div>
      </div>
    </body>
  </html>`;
}

export async function exportReportAsPdf(report: LabReport): Promise<{ uri?: string; mode: 'shared' | 'printed' }> {
  const html = buildReportPdfHtml(report);

  if (Platform.OS === 'web') {
    await Print.printAsync({ html });
    return { mode: 'printed' };
  }

  const { uri } = await Print.printToFileAsync({ html });
  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: `Share Lab Report ${report.reportNumber}`,
      UTI: 'com.adobe.pdf',
    });
    return { uri, mode: 'shared' };
  }

  await Print.printAsync({ html });
  return { uri, mode: 'printed' };
}
