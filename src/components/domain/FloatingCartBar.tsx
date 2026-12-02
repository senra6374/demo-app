import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowRight, ShoppingBag } from 'lucide-react-native';
import { useCart } from '@/providers/CartProvider';
import { floatingShadow } from '@/theme/tokens';
import { formatCurrency } from '@/utils/formatters';

export function FloatingCartBar() {
  const router = useRouter();
  const { summary } = useCart();

  if (summary.itemCount === 0) return null;

  return (
    <View
      style={floatingShadow}
      className="border-t border-[#E2E8F0] bg-white px-4 py-3"
    >
      <Pressable
        onPress={() => router.push('/cart')}
        accessibilityRole="button"
        accessibilityLabel={`View cart, ${summary.itemCount} tests selected`}
        style={({ pressed }) => ({ opacity: pressed ? 0.92 : 1 })}
        className="flex-row items-center justify-between rounded-2xl bg-[#0F4C81] px-4 py-3"
      >
        <View className="flex-row items-center gap-3 flex-1 pr-2">
          <View className="h-10 w-10 items-center justify-center rounded-xl bg-white/15">
            <ShoppingBag size={18} color="#FFFFFF" />
          </View>
          <View className="flex-1">
            <Text className="text-[13px] font-bold text-white">
              {summary.itemCount} {summary.itemCount === 1 ? 'Test' : 'Tests'} Selected
            </Text>
            <Text numberOfLines={1} className="text-[12px] text-[#DBEAFE]">
              Est. {formatCurrency(summary.pricingCentreVisit.totalAmount)}
              {summary.pricingCentreVisit.discountAmount > 0 ? ' • 10% bundle applied' : ''}
            </Text>
          </View>
        </View>
        <View className="flex-row items-center gap-1 rounded-xl bg-[#0D9488] px-3.5 py-2">
          <Text className="text-[13px] font-bold text-white">Continue</Text>
          <ArrowRight size={14} color="#FFFFFF" />
        </View>
      </Pressable>
    </View>
  );
}
