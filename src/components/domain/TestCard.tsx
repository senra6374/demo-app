import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Check, Clock, Plus } from 'lucide-react-native';
import { DiagnosticTest } from '@/models/test';
import { colors } from '@/theme/tokens';
import { formatCurrency } from '@/utils/formatters';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

interface TestCardProps {
  test: DiagnosticTest;
  inCart: boolean;
  onPress: () => void;
  onToggleCart: () => void;
  variant?: 'full' | 'compact';
  className?: string;
}

export function TestCard({
  test,
  inCart,
  onPress,
  onToggleCart,
  variant = 'full',
  className = '',
}: TestCardProps) {
  const isCompact = variant === 'compact';

  return (
    <Card
      onPress={onPress}
      accessibilityLabel={`${test.name}, ${formatCurrency(test.price)}`}
      className={`${isCompact ? 'w-[264px] justify-between' : 'mb-3'} ${className}`}
    >
      <View>
        <View className="flex-row items-center justify-between gap-2">
          <Badge label={test.categoryName} tone="blue" />
          {test.fastingRequired ? (
            <Badge label={`${test.fastingHours ?? 8}h Fasting`} tone="warning" />
          ) : (
            <Badge label="No Fasting" tone="teal" />
          )}
        </View>

        <Text
          numberOfLines={2}
          className="mt-3 text-[15px] font-bold leading-5 text-[#0F172A]"
        >
          {test.name}
        </Text>

        <Text numberOfLines={2} className="mt-1 text-[13px] leading-5 text-[#475569]">
          {test.description}
        </Text>

        {!isCompact ? (
          <View className="mt-3 flex-row items-center gap-2">
            <Clock size={14} color={colors.inkMuted} />
            <Text numberOfLines={1} className="text-[12px] font-medium text-[#64748B]">
              {test.sampleType} • {test.estimatedTurnaroundText}
            </Text>
          </View>
        ) : null}
      </View>

      <View className="mt-4 flex-row items-center justify-between border-t border-[#F1F5F9] pt-3">
        <View>
          <Text className="text-[11px] font-medium text-[#64748B]">Price</Text>
          <Text className="text-[17px] font-bold text-[#0F172A]">
            {formatCurrency(test.price)}
          </Text>
        </View>

        <View className="flex-row items-center gap-2">
          {!isCompact ? (
            <Pressable
              onPress={onPress}
              accessibilityRole="button"
              accessibilityLabel={`View details for ${test.shortName}`}
              className="min-h-[40px] items-center justify-center rounded-xl border border-[#E2E8F0] bg-white px-3 py-2"
            >
              <Text className="text-[13px] font-semibold text-[#334155]">Details</Text>
            </Pressable>
          ) : null}

          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onToggleCart();
            }}
            accessibilityRole="button"
            accessibilityLabel={
              inCart ? `Remove ${test.shortName} from selection` : `Add ${test.shortName}`
            }
            style={({ pressed }) => ({
              opacity: pressed ? 0.85 : 1,
              transform: [{ scale: pressed ? 0.96 : 1 }],
            })}
            className={`min-h-[40px] flex-row items-center rounded-xl border px-3 py-2 ${
              inCart
                ? 'border-[#0D9488] bg-[#F0FDFA]'
                : 'border-[#0F4C81] bg-[#0F4C81]'
            }`}
          >
            {inCart ? (
              <>
                <Check size={15} color={colors.teal} />
                <Text className="ml-1 text-[13px] font-semibold text-[#0D9488]">Added</Text>
              </>
            ) : (
              <>
                <Plus size={15} color="#FFFFFF" />
                <Text className="ml-1 text-[13px] font-semibold text-white">Add Test</Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    </Card>
  );
}
