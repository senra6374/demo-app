import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { AlertCircle, ArrowRight, Plus, ShoppingBag, Trash2 } from 'lucide-react-native';
import { pricingConfig } from '@/config/pricingConfig';
import { copy } from '@/content/copy';
import { useCart } from '@/providers/CartProvider';
import { useToast } from '@/providers/ToastProvider';
import { colors, floatingShadow } from '@/theme/tokens';
import { formatCurrency } from '@/utils/formatters';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { BundleSavingsBanner } from '@/components/domain/BundleSavingsBanner';
import { PriceSummaryCard } from '@/components/domain/PriceSummaryCard';

export default function CartScreen() {
  const router = useRouter();
  const { summary, removeTest, clearCart } = useCart();
  const { showToast } = useToast();
  const [clearDialogOpen, setClearDialogOpen] = useState(false);

  return (
    <SafeAreaView className="flex-1 bg-[#F6F8FB]">
      <ScreenHeader
        title={copy.cart.title}
        subtitle={`${summary.itemCount} test${summary.itemCount === 1 ? '' : 's'} selected`}
        rightAction={
          summary.itemCount > 0 ? (
            <Pressable
              onPress={() => setClearDialogOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Clear selected tests"
              className="min-h-[36px] justify-center px-2.5 py-1"
            >
              <Text className="text-[13px] font-semibold text-[#DC2626]">Clear all</Text>
            </Pressable>
          ) : undefined
        }
      />

      {summary.itemCount === 0 ? (
        <View className="flex-1 justify-center p-5">
          <EmptyState
            icon={<ShoppingBag size={28} color={colors.primary} />}
            title={copy.cart.emptyTitle}
            description={copy.cart.emptyDesc}
            actionLabel={copy.actions.exploreTests}
            onAction={() => router.replace('/(tabs)/tests')}
          />
        </View>
      ) : (
        <>
          <ScrollView className="flex-1" contentContainerClassName="p-4 pb-8 gap-4">
            <BundleSavingsBanner
              itemCount={summary.itemCount}
              subtotal={summary.pricingCentreVisit.subtotal}
              discountAmount={summary.pricingCentreVisit.discountAmount}
            />

            {summary.requiresFasting ? (
              <View className="flex-row items-start gap-2.5 rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-3.5">
                <AlertCircle size={18} color={colors.warning} style={{ marginTop: 1 }} />
                <Text className="flex-1 text-[12px] leading-5 text-[#92400E]">
                  Fasting needed: Please fast for at least {summary.maxFastingHours} hours before
                  sample collection. Morning slots are usually easiest.
                </Text>
              </View>
            ) : null}

            <View className="gap-3">
              {summary.items.map((test) => (
                <Card key={test.id}>
                  <View className="flex-row items-start justify-between gap-3">
                    <View className="flex-1">
                      <View className="flex-row flex-wrap items-center gap-2">
                        <Badge label={test.categoryName} tone="blue" />
                        <Text className="text-[11px] font-medium text-[#64748B]">
                          {test.sampleType}
                        </Text>
                      </View>
                      <Text className="mt-2.5 text-[15px] font-bold leading-5 text-[#0F172A]">
                        {test.name}
                      </Text>
                      <Text className="mt-1 text-[12px] text-[#64748B]">
                        {test.estimatedTurnaroundText}
                      </Text>
                    </View>

                    <View className="items-end justify-between">
                      <Text className="text-[16px] font-bold text-[#0F172A]">
                        {formatCurrency(test.price)}
                      </Text>
                      <Pressable
                        onPress={() => removeTest(test.id)}
                        accessibilityRole="button"
                        accessibilityLabel={`Remove ${test.name}`}
                        className="mt-3 min-h-[34px] flex-row items-center gap-1 rounded-xl bg-[#FEF2F2] px-2.5 py-1.5"
                      >
                        <Trash2 size={14} color={colors.danger} />
                        <Text className="text-[11px] font-semibold text-[#DC2626]">
                          {copy.actions.remove}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                </Card>
              ))}
            </View>

            <Button
              title={copy.cart.addMore}
              variant="outline"
              size="md"
              leftIcon={<Plus size={16} color={colors.primary} />}
              onPress={() => router.push('/(tabs)/tests')}
            />

            <PriceSummaryCard
              pricing={summary.pricingCentreVisit}
              itemCount={summary.itemCount}
              title="Estimated Summary (Centre Visit)"
            />

            <Text className="px-2 text-center text-[12px] leading-4 text-[#64748B]">
              Home collection is free on orders of{' '}
              {formatCurrency(pricingConfig.HOME_COLLECTION_FREE_THRESHOLD)} or more (otherwise{' '}
              {formatCurrency(pricingConfig.HOME_COLLECTION_FEE)}).
            </Text>
          </ScrollView>

          <View style={floatingShadow} className="border-t border-[#E2E8F0] bg-white px-4 py-3">
            <Button
              title={copy.cart.continueToBooking}
              size="lg"
              fullWidth
              rightIcon={<ArrowRight size={18} color="#FFFFFF" />}
              onPress={() => router.push('/booking')}
            />
          </View>
        </>
      )}

      <ConfirmDialog
        visible={clearDialogOpen}
        onClose={() => setClearDialogOpen(false)}
        title={copy.cart.clearTitle}
        description={copy.cart.clearDesc}
        confirmLabel={copy.cart.clearConfirm}
        confirmVariant="danger"
        onConfirm={async () => {
          setClearDialogOpen(false);
          await clearCart();
          showToast('Selected tests cleared', 'info');
        }}
      />
    </SafeAreaView>
  );
}
