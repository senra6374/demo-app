import { useQuery } from '@tanstack/react-query';
import { repositories } from '@/repositories';
import { useAuth } from '@/providers/AuthProvider';

export function useReports() {
  const { patient } = useAuth();
  return useQuery({
    queryKey: ['reports', patient?.id],
    queryFn: () => repositories.report.getReportsForPatient(patient!.id),
    enabled: Boolean(patient?.id),
  });
}

export function useReportDetail(reportId: string) {
  return useQuery({
    queryKey: ['report', reportId],
    queryFn: () => repositories.report.getReportMetadataById(reportId),
    enabled: Boolean(reportId),
  });
}
