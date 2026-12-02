import React from 'react';
import { Text, View } from 'react-native';
import { Check, CircleDot } from 'lucide-react-native';
import { LabStage, LabStageHistoryItem } from '@/models/appointment';
import { colors } from '@/theme/tokens';
import { formatDateTimeDisplay } from '@/utils/formatters';

interface LabTimelineProps {
  timeline: LabStageHistoryItem[];
  currentStage: LabStage;
}

export function LabTimeline({ timeline, currentStage }: LabTimelineProps) {
  return (
    <View className="py-1">
      {timeline.map((step, index) => {
        const isLast = index === timeline.length - 1;
        const isCurrent = step.stage === currentStage;
        const isDone = step.completed;

        return (
          <View key={step.stage} className="flex-row">
            <View className="mr-3 items-center">
              <View
                className={`h-7 w-7 items-center justify-center rounded-full border ${
                  isCurrent
                    ? 'border-[#0D9488] bg-[#F0FDFA]'
                    : isDone
                    ? 'border-[#059669] bg-[#059669]'
                    : 'border-[#CBD5E1] bg-white'
                }`}
              >
                {isCurrent ? (
                  <CircleDot size={16} color={colors.teal} />
                ) : isDone ? (
                  <Check size={14} color="#FFFFFF" />
                ) : (
                  <Text className="text-[11px] font-bold text-[#94A3B8]">{index + 1}</Text>
                )}
              </View>
              {!isLast ? (
                <View
                  className={`my-1 w-0.5 flex-1 min-h-[28px] ${
                    isDone && timeline[index + 1]?.completed ? 'bg-[#059669]' : 'bg-[#E2E8F0]'
                  }`}
                />
              ) : null}
            </View>

            <View className={`flex-1 ${isLast ? 'pb-1' : 'pb-4'}`}>
              <View className="flex-row items-center justify-between gap-2">
                <Text
                  className={`flex-1 text-[14px] font-semibold ${
                    isCurrent
                      ? 'text-[#0D9488]'
                      : isDone
                      ? 'text-[#0F172A]'
                      : 'text-[#94A3B8]'
                  }`}
                >
                  {step.label}
                </Text>
                {isCurrent ? (
                  <View className="rounded-full bg-[#CCFBF1] px-2 py-0.5">
                    <Text className="text-[10px] font-bold text-[#0F766E]">CURRENT</Text>
                  </View>
                ) : null}
              </View>
              <Text className="mt-0.5 text-[12px] leading-4 text-[#64748B]">
                {step.description}
              </Text>
              {step.timestamp ? (
                <Text className="mt-1 text-[11px] font-medium text-[#94A3B8]">
                  {formatDateTimeDisplay(step.timestamp)}
                </Text>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}
