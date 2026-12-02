import React, { useMemo, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { FileText } from 'lucide-react-native';
import { copy } from '@/content/copy';
import { useReports } from '@/hooks/useReports';
import { getErrorMessage } from '@/models/errors';
import { LabReport, ReportStatus } from '@/models/report';
import { useToast } from '@/providers/ToastProvider';
import { repositories } from '@/repositories';
import { exportReportAsPdf } from '@/services/pdfReportService';
import { colors } from '@/theme/tokens';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { SearchBar } from '@/components/ui/SearchBar';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { ReportCard } from '@/components/domain/ReportCard';

export default function ReportsScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const { data: reports = [], isLoading, isError, refetch } = useReports();
  const [filter, setFilter] = useState<'ALL' | ReportStatus>('ALL');
  const [search, setSearch] = useState('');
  const [exportingId, setExportingId] = useState<string | null>(null);

  const tabItems = useMemo(
    () => [
      { key: 'ALL' as const, label: 'All', count: reports.length },
      {
        key: 'PUBLISHED' as const,
        label: 'Ready',
        count: reports.filter((r) => r.status === 'PUBLISHED' && r.isVerified).length,
      },
      {
        key: 'PENDING_VERIFICATION' as const,
        label: 'Processing',
        count: reports.filter((r) => r.status !== 'PUBLISHED' || !r.isVerified).length,
      },
    ],
    [reports]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((r) => {
      const isReady = r.status === 'PUBLISHED' && r.isVerified;
      if (filter === 'PUBLISHED' && !isReady) return false;
      if (filter === 'PENDING_VERIFICATION' && isReady) return false;

      if (!q) return true;
      return (
        r.reportNumber.toLowerCase().includes(q) ||
        r.bookingCode.toLowerCase().includes(q) ||
        r.patientSnapshot.fullName.toLowerCase().includes(q) ||
        r.testNames.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [filter, reports, search]);

  const handleDownloadPdf = async (report: LabReport) => {
    if (report.status !== 'PUBLISHED' || !report.isVerified) {
      showToast('This report is still processing and will open once verified.', 'info');
      return;
    }
    setExportingId(report.id);
    try {
      const fullReport = await repositories.report.getReportById(report.id);
      await exportReportAsPdf(fullReport);
    } catch (error) {
      showToast(getErrorMessage(error, copy.errors.reportDownloadFailed), 'error');
    } finally {
      setExportingId(null);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F6F8FB]" edges={['top']}>
      <View className="border-b border-[#E2E8F0] bg-white px-4 pb-3 pt-4">
        <Text className="text-[22px] font-bold leading-7 text-[#0F172A]">
          {copy.reports.title}
        </Text>
        <Text className="mt-1 text-[12px] font-medium text-[#64748B]">
          {copy.reports.subtitle}
        </Text>

        <View className="mt-3">
          <SearchBar
            value={search}
            onChangeText={setSearch}
            placeholder="Search by test name, report ID, or booking code"
            accessibilityLabel="Search lab reports"
          />
        </View>

        <SegmentedTabs
          items={tabItems}
          value={filter}
          onChange={setFilter}
          className="mt-3"
        />
      </View>

      {isLoading ? (
        <View className="p-4">
          <CardSkeleton />
          <CardSkeleton />
        </View>
      ) : isError ? (
        <View className="p-4">
          <ErrorState
            title="Unable to load reports"
            message={copy.errors.reportsLoadFailed}
            onRetry={() => refetch()}
          />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerClassName="p-4 pb-8"
          ListHeaderComponent={
            filtered.length > 0 ? (
              <Text className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-[#64748B]">
                {filter === 'ALL' && !search.trim()
                  ? `Report History (${filtered.length})`
                  : `Matching Reports (${filtered.length})`}
              </Text>
            ) : undefined
          }
          ListEmptyComponent={
            <EmptyState
              icon={<FileText size={26} color={colors.primary} />}
              title={search.trim() ? 'No matching reports' : copy.reports.emptyTitle}
              description={
                search.trim()
                  ? 'Try searching with a different test name or booking reference.'
                  : copy.reports.emptyDesc
              }
              actionLabel={
                search.trim()
                  ? 'Clear Search'
                  : reports.length === 0
                  ? copy.actions.exploreTests
                  : undefined
              }
              onAction={
                search.trim()
                  ? () => {
                      setSearch('');
                      setFilter('ALL');
                    }
                  : reports.length === 0
                  ? () => router.push('/(tabs)/tests')
                  : undefined
              }
            />
          }
          renderItem={({ item }) => (
            <ReportCard
              report={item}
              downloading={exportingId === item.id}
              onPress={() => router.push(`/report/${item.id}`)}
              onDownloadPdf={() => handleDownloadPdf(item)}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}
