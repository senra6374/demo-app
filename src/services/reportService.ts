import { TestParameterDefinition } from '@/models/test';
import { LabReport, ReportParameterResult, ResultFlag } from '@/models/report';
import { AppError } from '@/models/errors';

/**
 * Evaluates a measured numeric value strictly against configured reference limits.
 * Never outputs medical diagnoses.
 */
export function evaluateParameterFlag(
  numericValue: number | undefined,
  param: Pick<TestParameterDefinition, 'referenceMin' | 'referenceMax'>
): ResultFlag {
  if (numericValue === undefined || Number.isNaN(numericValue)) {
    return 'INFO';
  }
  if (param.referenceMin !== undefined && numericValue < param.referenceMin) {
    return 'LOW';
  }
  if (param.referenceMax !== undefined && numericValue > param.referenceMax) {
    return 'HIGH';
  }
  return 'NORMAL';
}

export function assertReportAccessible(report: LabReport | undefined): LabReport {
  if (!report) {
    throw new AppError('NOT_FOUND', 'Laboratory report not found.');
  }
  if (report.status !== 'PUBLISHED' || !report.isVerified) {
    throw new AppError(
      'REPORT_NOT_READY',
      'This report is still undergoing laboratory verification and cannot be viewed or downloaded yet.'
    );
  }
  return report;
}

/**
 * Generates deterministic fictional demo results for any DiagnosticTest parameter
 * when advancing a demo appointment to Report Ready.
 */
export function buildSimulatedResultForParameter(
  param: TestParameterDefinition,
  seedIndex: number
): ReportParameterResult {
  if (param.referenceMin === undefined && param.referenceMax === undefined) {
    return {
      parameterId: param.id,
      parameterName: param.name,
      measuredValue: param.referenceText || 'Within expected limits',
      unit: param.unit,
      referenceText: param.referenceText,
      flag: 'NORMAL',
    };
  }

  const min = param.referenceMin ?? 0;
  const max = param.referenceMax ?? min + 100;
  const span = Math.max(1, max - min);

  // Produce mostly normal values, with an occasional mildly elevated/low value (~1 in 5) for realism
  let numericValue: number;
  if (seedIndex % 5 === 3 && param.referenceMax !== undefined) {
    numericValue = Number((max + span * 0.12).toFixed(2));
  } else if (seedIndex % 7 === 5 && param.referenceMin !== undefined && min > 0) {
    numericValue = Number(Math.max(0.1, min - span * 0.1).toFixed(2));
  } else {
    numericValue = Number((min + span * (0.35 + ((seedIndex % 4) * 0.12))).toFixed(2));
  }

  // Format integers cleanly for large counts
  const displayValue =
    max >= 500 ? String(Math.round(numericValue)) : String(Number(numericValue.toFixed(2)));
  const finalNumeric = Number(displayValue);

  return {
    parameterId: param.id,
    parameterName: param.name,
    measuredValue: displayValue,
    numericValue: finalNumeric,
    unit: param.unit,
    referenceText: param.referenceText,
    referenceMin: param.referenceMin,
    referenceMax: param.referenceMax,
    flag: evaluateParameterFlag(finalNumeric, param),
  };
}
