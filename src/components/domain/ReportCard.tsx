import React from 'react';
import { Text, View } from 'react-native';
import { Clock, Download, FileCheck2, Lock } from 'lucide-react-native';
import { LabReport } from '@/models/report';
import { colors } from '@/theme/tokens';
import { formatDateDisplay } from '@/utils/formatters';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface ReportCardProps {
  report: LabReport;
  onPress: () => void;
  onDownloadPdf?: () => void;
  downloading?: boolean;
  showPatientName?: boolean;
  className?: string;
}

export function ReportCard({
  report,
  onPress,
  onDownloadPdf,
  downloading = false,
  showPatientName = true,
  className = '',
}: ReportCardProps) {
  const isReady = report.status === 'PUBLISHED' && report.isVerified;
  const displayDate = isReady
    ? formatDateDisplay(report.publishedAt ?? report.collectedAt)
    : formatDateDisplay(report.collectedAt);

  return (
    <Card
      onPress={onPress}
      accessibilityLabel={`${report.testNames.join(', ')}, status ${
        isReady ? 'Ready' : 'Processing'
      }`}
      className={`mb-3 ${className}`}
    >
      <View className="flex-row items-center justify-between gap-2">
        <View className="flex-row items-center gap-2">
          {isReady ? (
            <FileCheck2 size={18} color={colors.success} />
          ) : (
            <Clock size={18} color={colors.warning} />
          )}
          <Text className="text-[12px] font-bold tracking-wide text-[#0F4C81]">
            {report.bookingCode}
          </Text>
        </View>
        <Badge
          label={isReady ? 'Ready' : 'Processing'}
          tone={isReady ? 'success' : 'warning'}
        />
      </View>

      <Text numberOfLines={2} className="mt-3 text-[15px] font-bold leading-5 text-[#0F172A]">
        {report.testNames.join(', ')}
      </Text>

      <View className="mt-2 gap-1">
        <Text className="text-[12px] font-medium text-[#64748B]">
          {isReady ? `Report Date: ${displayDate}` : `Collected: ${displayDate}`} •{' '}
          {report.reportNumber}
        </Text>
        {showPatientName ? (
          <Text className="text-[12px] text-[#64748B]">
            Patient: {report.patientSnapshot.fullName}
          </Text>
        ) : null}
      </View>

      <View className="mt-4 border-t border-[#F1F5F9] pt-3">
        {isReady ? (
          <View className="flex-row items-center gap-3">
            <View className="flex-1">
              <Button
                title="View Report"
                variant="outline"
                size="sm"
                fullWidth
                onPress={onPress}
              />
            </View>
            {onDownloadPdf ? (
              <View className="flex-1">
                <Button
                  title="Download PDF"
                  variant="teal"
                  size="sm"
                  fullWidth
                  loading={downloading}
                  leftIcon={<Download size={14} color="#FFFFFF" />}
                  onPress={onDownloadPdf}
                />
              </View>
            ) : null}
          </View>
        ) : (
          <View className="flex-row items-center gap-2">
            <Lock size={14} color={colors.warning} />
            <Text className="flex-1 text-[12px] font-medium text-[#B45309]">
              Report is processing. Available once verified by our pathologist.
            </Text>
          </View>
        )}
      </View>
    </Card>
  );
}
