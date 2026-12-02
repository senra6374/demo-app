import React from 'react';
import { Text, View } from 'react-native';
import { ReportParameterResult, ResultFlag } from '@/models/report';
import { Badge, BadgeTone } from '@/components/ui/Badge';

const FLAG_META: Record<ResultFlag, { label: string; tone: BadgeTone; valueColor: string }> = {
  NORMAL: { label: 'Normal', tone: 'success', valueColor: 'text-[#0F172A]' },
  HIGH: { label: 'High', tone: 'danger', valueColor: 'text-[#DC2626]' },
  LOW: { label: 'Low', tone: 'warning', valueColor: 'text-[#B45309]' },
  INFO: { label: 'Info', tone: 'info', valueColor: 'text-[#0F172A]' },
};

export function ReportResultRow({
  result,
  isLast = false,
}: {
  result: ReportParameterResult;
  isLast?: boolean;
}) {
  const meta = FLAG_META[result.flag];

  return (
    <View className={`py-3 ${isLast ? '' : 'border-b border-[#F1F5F9]'}`}>
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <Text className="text-[14px] font-semibold text-[#0F172A]">
            {result.parameterName}
          </Text>
          <Text className="mt-1 text-[12px] text-[#64748B]">
            Ref. Range: {result.referenceText}
          </Text>
        </View>
        <View className="items-end">
          <View className="flex-row items-baseline gap-1">
            <Text className={`text-[16px] font-bold ${meta.valueColor}`}>
              {result.measuredValue}
            </Text>
            {result.unit ? (
              <Text className="text-[12px] text-[#64748B]">{result.unit}</Text>
            ) : null}
          </View>
          <Badge label={meta.label} tone={meta.tone} className="mt-1.5" />
        </View>
      </View>
    </View>
  );
}
