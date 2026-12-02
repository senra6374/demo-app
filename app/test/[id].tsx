import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  CheckCircle2,
  Clock,
  Info,
  ListChecks,
  ShoppingBag,
  TestTube2,
  Utensils,
} from 'lucide-react-native';
import { copy } from '@/content/copy';
import { useTestDetail } from '@/hooks/useCatalogue';
import { useCart } from '@/providers/CartProvider';
import { useToast } from '@/providers/ToastProvider';
import { colors, floatingShadow } from '@/theme/tokens';
import { formatCurrency } from '@/utils/formatters';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { CardSkeleton } from '@/components/ui/Skeleton';

export default function TestDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: test, isLoading, isError, refetch } = useTestDetail(id);
  const { isInCart, toggleTest } = useCart();
  const { showToast } = useToast();

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-[#F6F8FB]">
        <ScreenHeader title="Test Details" />
        <View className="p-4">
          <CardSkeleton />
          <CardSkeleton />
        </View>
      </SafeAreaView>
    );
  }

  if (isError || !test) {
    return (
      <SafeAreaView className="flex-1 bg-[#F6F8FB]">
        <ScreenHeader title="Test Details" />
        <View className="p-4">
          <ErrorState
            title="Unable to load test details"
            message={copy.errors.testLoadFailed}
            onRetry={() => refetch()}
          />
        </View>
      </SafeAreaView>
    );
  }

  const added = isInCart(test.id);

  return (
    <SafeAreaView className="flex-1 bg-[#F6F8FB]">
      <ScreenHeader title={test.shortName} subtitle={test.categoryName} />

      <ScrollView className="flex-1" contentContainerClassName="p-4 pb-10 gap-5">
        {/* General Overview */}
        <Card>
          <View className="flex-row items-center justify-between">
            <Badge label={test.categoryName} tone="blue" />
            <Text className="text-[12px] font-semibold text-[#64748B]">Code: {test.code}</Text>
          </View>
          <Text className="mt-3 text-[22px] font-bold leading-7 text-[#0F172A]">
            {test.name}
          </Text>
          <Text className="mt-2 text-[14px] leading-5 text-[#475569]">{test.description}</Text>

          <View className="mt-4 flex-row items-center justify-between border-t border-[#F1F5F9] pt-4">
            <View>
              <Text className="text-[12px] font-medium text-[#64748B]">Price</Text>
              <Text className="text-[24px] font-bold text-[#0F4C81]">
                {formatCurrency(test.price)}
              </Text>
            </View>
            <Badge
              label={
                test.fastingRequired
                  ? `${test.fastingHours ?? 8} Hours Fasting`
                  : 'No Fasting Needed'
              }
              tone={test.fastingRequired ? 'warning' : 'teal'}
            />
          </View>
        </Card>

        {/* Medical Requirements Section */}
        <View className="gap-3">
          <Text className="text-[17px] font-bold text-[#0F172A]">Medical Requirements</Text>
          <View className="flex-row gap-3">
            <Card className="flex-1">
              <View className="h-9 w-9 items-center justify-center rounded-xl bg-[#F0FDFA]">
                <TestTube2 size={18} color={colors.teal} />
              </View>
              <Text className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                Sample Type
              </Text>
              <Text className="mt-1 text-[14px] font-bold text-[#0F172A]">{test.sampleType}</Text>
            </Card>

            <Card className="flex-1">
              <View className="h-9 w-9 items-center justify-center rounded-xl bg-[#EFF6FF]">
                <Clock size={18} color={colors.primary} />
              </View>
              <Text className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                Report Delivery
              </Text>
              <Text className="mt-1 text-[13px] font-bold text-[#0F172A]">
                {test.estimatedTurnaroundText}
              </Text>
            </Card>
          </View>

          <Card>
            <View className="mb-3 flex-row items-center gap-2">
              <Utensils size={18} color={colors.primary} />
              <Text className="text-[15px] font-bold text-[#0F172A]">
                Preparation Instructions
              </Text>
            </View>
            <View className="gap-3">
              {test.preparationInstructions.map((inst, idx) => (
                <View key={idx} className="flex-row items-start gap-2">
                  <CheckCircle2 size={16} color={colors.teal} style={{ marginTop: 2 }} />
                  <Text className="flex-1 text-[13px] leading-5 text-[#334155]">{inst}</Text>
                </View>
              ))}
            </View>
          </Card>
        </View>

        {/* Included Parameters */}
        <Card>
          <View className="mb-3 flex-row items-center gap-2">
            <ListChecks size={18} color={colors.primary} />
            <Text className="text-[15px] font-bold text-[#0F172A]">
              Included Parameters ({test.parameters.length})
            </Text>
          </View>
          <View className="gap-3">
            {test.parameters.map((param) => (
              <View
                key={param.id}
                className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3"
              >
                <View className="flex-row items-start justify-between gap-2">
                  <Text className="flex-1 text-[14px] font-bold text-[#0F172A]">
                    {param.name}
                  </Text>
                  <Badge label={`Ref: ${param.referenceText}`} tone="neutral" />
                </View>
                <Text className="mt-1 text-[12px] leading-4 text-[#475569]">
                  {param.patientFriendlyNote}
                </Text>
              </View>
            ))}
          </View>
        </Card>

        <View className="flex-row items-start gap-2 rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] p-4">
          <Info size={16} color={colors.info} style={{ marginTop: 2 }} />
          <Text className="flex-1 text-[12px] leading-5 text-[#075985]">
            {copy.tests.nonDiagnosticNotice}
          </Text>
        </View>
      </ScrollView>

      <View
        style={floatingShadow}
        className="flex-row items-center gap-3 border-t border-[#E2E8F0] bg-white px-4 py-3"
      >
        <View className="flex-1">
          <Button
            title={added ? copy.actions.remove : copy.actions.addTest}
            variant={added ? 'outline' : 'primary'}
            size="lg"
            fullWidth
            onPress={async () => {
              const nowAdded = await toggleTest(test.id);
              showToast(
                nowAdded ? `${test.shortName} added to your selection` : `${test.shortName} removed`,
                'info'
              );
            }}
          />
        </View>
        {added ? (
          <View className="flex-1">
            <Button
              title="Proceed to Cart"
              variant="teal"
              size="lg"
              fullWidth
              leftIcon={<ShoppingBag size={17} color="#FFFFFF" />}
              onPress={() => router.push('/cart')}
            />
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}
