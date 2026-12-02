import React from 'react';
import { Text, View } from 'react-native';
import { CheckCircle2, Sparkles } from 'lucide-react-native';
import { pricingConfig } from '@/config/pricingConfig';
import { colors } from '@/theme/tokens';
import { formatCurrency } from '@/utils/formatters';

interface BundleSavingsBannerProps {
  itemCount: number;
  subtotal: number;
  discountAmount: number;
}

export function BundleSavingsBanner({
  itemCount,
  subtotal,
  discountAmount,
}: BundleSavingsBannerProps) {
  const unlocked = discountAmount > 0;
  const testsRemaining = Math.max(0, pricingConfig.BUNDLE_MIN_TESTS - itemCount);
  const progress = unlocked
    ? 100
    : Math.min(100, Math.round((itemCount / pricingConfig.BUNDLE_MIN_TESTS) * 100));

  return (
    <View
      className={`rounded-2xl border p-4 ${
        unlocked
          ? 'border-[#A7F3D0] bg-[#ECFDF5]'
          : 'border-[#BFDBFE] bg-[#EFF6FF]'
      }`}
    >
      <View className="flex-row items-center gap-2.5">
        <View className="h-9 w-9 items-center justify-center rounded-xl bg-white">
          {unlocked ? (
            <CheckCircle2 size={18} color={colors.success} />
          ) : (
            <Sparkles size={18} color={colors.primary} />
          )}
        </View>
        <View className="flex-1">
          <Text
            className={`text-[13px] font-bold ${
              unlocked ? 'text-[#065F46]' : 'text-[#0F4C81]'
            }`}
          >
            {unlocked
              ? `${pricingConfig.BUNDLE_DISCOUNT_PERCENT}% Bundle Savings Applied`
              : `Save ${pricingConfig.BUNDLE_DISCOUNT_PERCENT}% on Multi-Test Bookings`}
          </Text>
          <Text
            className={`mt-0.5 text-[12px] ${
              unlocked ? 'text-[#047857]' : 'text-[#334155]'
            }`}
          >
            {unlocked
              ? `You save ${formatCurrency(discountAmount)} on your selected tests.`
              : itemCount === 0
              ? `Book ${pricingConfig.BUNDLE_MIN_TESTS}+ tests or orders of ${formatCurrency(
                  pricingConfig.BUNDLE_MIN_SUBTOTAL
                )}+ to save ${pricingConfig.BUNDLE_DISCOUNT_PERCENT}% automatically.`
              : `Add ${testsRemaining} more test${
                  testsRemaining === 1 ? '' : 's'
                } (or reach ${formatCurrency(pricingConfig.BUNDLE_MIN_SUBTOTAL)}) to save ${
                  pricingConfig.BUNDLE_DISCOUNT_PERCENT
                }%. Current total: ${formatCurrency(subtotal)}.`}
          </Text>
        </View>
      </View>

      {!unlocked && itemCount > 0 ? (
        <View className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#DBEAFE]">
          <View style={{ width: `${progress}%` }} className="h-full rounded-full bg-[#0F4C81]" />
        </View>
      ) : null}
    </View>
  );
}
