import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileCheck2,
  Lock,
  Share2,
  ShieldCheck,
} from 'lucide-react-native';
import { DEMO_CENTRE_INFO } from '@/data/mock/centreInfo';
import { copy } from '@/content/copy';
import { useReportDetail } from '@/hooks/useReports';
import { getErrorMessage } from '@/models/errors';
import { useToast } from '@/providers/ToastProvider';
import { exportReportAsPdf } from '@/services/pdfReportService';
import { colors, floatingShadow } from '@/theme/tokens';
import { formatDateDisplay, formatDateTimeDisplay, formatGenderLabel } from '@/utils/formatters';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { ReportResultRow } from '@/components/domain/ReportResultRow';

export default function ReportDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { showToast } = useToast();
  const { data: report, isLoading, isError, refetch } = useReportDetail(id);
  const [exporting, setExporting] = useState(false);

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-[#F6F8FB]">
        <ScreenHeader title="Report Details" />
        <View className="p-4">
          <CardSkeleton />
          <CardSkeleton />
        </View>
      </SafeAreaView>
    );
  }

  if (isError || !report) {
    return (
      <SafeAreaView className="flex-1 bg-[#F6F8FB]">
        <ScreenHeader title="Report Details" />
        <View className="p-4">
          <ErrorState
            title="Unable to load report"
            message={copy.errors.reportLoadFailed}
            onRetry={() => refetch()}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (report.status !== 'PUBLISHED' || !report.isVerified) {
    return (
      <SafeAreaView className="flex-1 bg-[#F6F8FB]">
        <ScreenHeader title={report.reportNumber} subtitle="Processing" />
        <View className="flex-1 justify-center p-5">
          <Card className="items-center py-8">
            <View className="h-16 w-16 items-center justify-center rounded-full border border-[#FDE68A] bg-[#FFFBEB]">
              <Lock size={28} color={colors.warning} />
            </View>
            <Text className="mt-4 text-center text-[18px] font-bold text-[#0F172A]">
              {copy.reports.lockedTitle}
            </Text>
            <Text className="mt-2 max-w-[300px] text-center text-[13px] leading-5 text-[#475569]">
              {copy.reports.lockedDesc}
            </Text>
            <View className="mt-6 w-full">
              <Button
                title={copy.reports.viewTimelineCta}
                fullWidth
                onPress={() => router.replace(`/appointment/${report.appointmentId}`)}
              />
            </View>
          </Card>
        </View>
      </SafeAreaView>
    );
  }

  const handleExportPdf = async () => {
    setExporting(true);
    try {
      const res = await exportReportAsPdf(report);
      showToast(
        res.mode === 'shared'
          ? 'Your PDF report is ready to save or share.'
          : 'Print dialog opened for your PDF report.',
        'success'
      );
    } catch (error) {
      showToast(getErrorMessage(error, copy.errors.reportDownloadFailed), 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F6F8FB]">
      <ScreenHeader
        title={report.reportNumber}
        subtitle={`Report Date: ${formatDateDisplay(report.publishedAt ?? report.collectedAt)}`}
        rightAction={<Badge label="Ready" tone="success" />}
      />

      <ScrollView className="flex-1" contentContainerClassName="p-4 pb-10 gap-4">
        {/* Patient & Test Metadata */}
        <Card>
          <View className="flex-row items-center justify-between border-b border-[#F1F5F9] pb-3">
            <View className="flex-1 pr-2">
              <Text className="text-[15px] font-bold text-[#0F4C81]">
                {DEMO_CENTRE_INFO.shortName} Pathology Lab
              </Text>
              <Text className="mt-1 text-[12px] font-medium text-[#64748B]">
                {report.testNames.join(', ')}
              </Text>
            </View>
            <Badge
              label="Verified"
              tone="success"
              icon={<CheckCircle2 size={12} color={colors.success} />}
            />
          </View>

          <View className="mt-3 gap-2">
            <View className="flex-row justify-between gap-2">
              <Text className="text-[12px] text-[#64748B]">Patient Name</Text>
              <Text className="text-[13px] font-bold text-[#0F172A]">
                {report.patientSnapshot.fullName}
              </Text>
            </View>
            <View className="flex-row justify-between gap-2">
              <Text className="text-[12px] text-[#64748B]">Patient ID / Age / Gender</Text>
              <Text className="text-[12px] font-semibold text-[#334155]">
                {report.patientSnapshot.mrn} • {report.patientSnapshot.age}y /{' '}
                {formatGenderLabel(report.patientSnapshot.gender)}
              </Text>
            </View>
            <View className="flex-row justify-between gap-2">
              <Text className="text-[12px] text-[#64748B]">Booking Reference</Text>
              <Text className="text-[12px] font-semibold text-[#0F4C81]">
                {report.bookingCode}
              </Text>
            </View>
            <View className="flex-row justify-between gap-2">
              <Text className="text-[12px] text-[#64748B]">Report Date</Text>
              <Text className="text-[12px] text-[#334155]">
                {formatDateTimeDisplay(report.publishedAt)}
              </Text>
            </View>
          </View>
        </Card>

        {/* Report Document Preview */}
        {report.sections.map((section) => (
          <Card key={section.testId}>
            <View className="mb-1 flex-row items-center justify-between border-b border-[#E2E8F0] pb-3">
              <View className="flex-1 pr-2">
                <Text className="text-[15px] font-bold text-[#0F4C81]">{section.testName}</Text>
                <Text className="mt-1 text-[11px] font-medium text-[#64748B]">
                  Sample: {section.sampleType}
                </Text>
              </View>
              <FileCheck2 size={18} color={colors.teal} />
            </View>

            {section.results.map((result, idx) => (
              <ReportResultRow
                key={result.parameterId}
                result={result}
                isLast={idx === section.results.length - 1}
              />
            ))}
          </Card>
        ))}

        {/* Signatory */}
        <Card>
          <View className="flex-row items-center gap-3">
            <View className="h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF]">
              <ShieldCheck size={20} color={colors.primary} />
            </View>
            <View className="flex-1">
              <Text className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                Verified By
              </Text>
              <Text className="mt-1 text-[14px] font-bold text-[#0F172A]">
                {report.verifiedByRole ?? 'ClarityLab Pathologist'}
              </Text>
            </View>
          </View>
        </Card>

        {/* Disclaimer */}
        <View className="flex-row items-start gap-2 rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-4">
          <AlertTriangle size={17} color={colors.warning} style={{ marginTop: 2 }} />
          <Text className="flex-1 text-[12px] leading-5 text-[#92400E]">
            {report.disclaimer}
          </Text>
        </View>
      </ScrollView>

      <View
        style={floatingShadow}
        className="flex-row items-center gap-3 border-t border-[#E2E8F0] bg-white px-4 py-3"
      >
        <View className="flex-1">
          <Button
            title={copy.actions.downloadReport}
            variant="primary"
            size="lg"
            fullWidth
            loading={exporting}
            leftIcon={<Download size={17} color="#FFFFFF" />}
            onPress={handleExportPdf}
          />
        </View>
        <View className="flex-1">
          <Button
            title={copy.actions.shareReport}
            variant="teal"
            size="lg"
            fullWidth
            loading={exporting}
            leftIcon={<Share2 size={17} color="#FFFFFF" />}
            onPress={handleExportPdf}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
