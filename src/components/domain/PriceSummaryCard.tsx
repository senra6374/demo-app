import React from 'react';
import { Text, View } from 'react-native';
import { PricingBreakdown } from '@/models/cart';
import { formatCurrency } from '@/utils/formatters';
import { Card } from '@/components/ui/Card';

interface PriceSummaryCardProps {
  pricing: PricingBreakdown;
  itemCount: number;
  title?: string;
}

export function PriceSummaryCard({
  pricing,
  itemCount,
  title = 'Price Summary',
}: PriceSummaryCardProps) {
  return (
    <Card>
      <Text className="mb-3 text-[15px] font-bold text-[#0F172A]">{title}</Text>
      <View className="gap-2.5">
        <View className="flex-row items-center justify-between">
          <Text className="text-[13px] text-[#475569]">
            Tests ({itemCount} {itemCount === 1 ? 'test' : 'tests'})
          </Text>
          <Text className="text-[14px] font-semibold text-[#0F172A]">
            {formatCurrency(pricing.subtotal)}
          </Text>
        </View>

        {pricing.discountAmount > 0 ? (
          <View className="flex-row items-center justify-between">
            <Text className="flex-1 pr-2 text-[13px] text-[#059669]">
              {pricing.discountLabel ?? 'Bundle Savings'}
            </Text>
            <Text className="text-[14px] font-semibold text-[#059669]">
              -{formatCurrency(pricing.discountAmount)}
            </Text>
          </View>
        ) : null}

        <View className="flex-row items-center justify-between">
          <Text className="text-[13px] text-[#475569]">Sample Collection</Text>
          <Text className="text-[14px] font-semibold text-[#0F172A]">
            {pricing.homeCollectionFee > 0 ? formatCurrency(pricing.homeCollectionFee) : 'FREE'}
          </Text>
        </View>

        <View className="my-1 border-t border-[#E2E8F0]" />

        <View className="flex-row items-center justify-between">
          <Text className="text-[15px] font-bold text-[#0F172A]">Total Amount</Text>
          <Text className="text-[18px] font-bold text-[#0F4C81]">
            {formatCurrency(pricing.totalAmount)}
          </Text>
        </View>
      </View>
    </Card>
  );
}
