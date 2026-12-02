import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Banknote, CreditCard, Info, Smartphone } from 'lucide-react-native';
import { copy } from '@/content/copy';
import { useCreateBooking } from '@/hooks/useAppointments';
import { Appointment } from '@/models/appointment';
import { getErrorMessage } from '@/models/errors';
import { PaymentMethod, PaymentRecord } from '@/models/payment';
import { useAuth } from '@/providers/AuthProvider';
import { useCart } from '@/providers/CartProvider';
import { useToast } from '@/providers/ToastProvider';
import { CheckoutPaymentFormValues, checkoutPaymentSchema } from '@/schemas/bookingSchemas';
import { colors, floatingShadow } from '@/theme/tokens';
import {
  formatCollectionMethodLabel,
  formatCurrency,
  formatDateDisplay,
  formatPhoneDisplay,
} from '@/utils/formatters';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SuccessState } from '@/components/ui/SuccessState';
import { PriceSummaryCard } from '@/components/domain/PriceSummaryCard';

const PAYMENT_OPTIONS: Array<{
  method: PaymentMethod;
  title: string;
  subtitle: string;
  icon: typeof Smartphone;
}> = [
  {
    method: 'UPI',
    title: 'UPI (Demo)',
    subtitle: 'Instant sample confirmation — no real debit',
    icon: Smartphone,
  },
  {
    method: 'CARD',
    title: 'Debit or Credit Card (Demo)',
    subtitle: 'Sample card authorization — no charge',
    icon: CreditCard,
  },
  {
    method: 'CASH_AT_CENTRE',
    title: 'Pay at Centre or Collection',
    subtitle: 'Pay in cash or UPI when your sample is collected',
    icon: Banknote,
  },
];

export default function CheckoutScreen() {
  const router = useRouter();
  const { patient } = useAuth();
  const { summary, bookingDraft, clearCart } = useCart();
  const { showToast } = useToast();
  const createBooking = useCreateBooking();

  const [confirmedResult, setConfirmedResult] = useState<{
    appointment: Appointment;
    payment: PaymentRecord;
  } | null>(null);

  const {
    control,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutPaymentFormValues>({
    resolver: zodResolver(checkoutPaymentSchema),
    defaultValues: {
      method: 'UPI',
      upiId: 'patient@demoupi',
      cardLast4: '4242',
    },
  });

  const selectedMethod = watch('method');

  if (!bookingDraft || summary.itemCount === 0) {
    if (confirmedResult) {
      return (
        <SafeAreaView className="flex-1 bg-white">
          <Modal visible transparent animationType="fade">
            <View className="flex-1 items-center justify-center bg-black/50 px-4 py-6">
              <View className="max-h-[90%] w-full max-w-[420px] overflow-hidden rounded-3xl bg-white">
                <ScrollView
                  bounces={false}
                  showsVerticalScrollIndicator={false}
                  contentContainerClassName="p-6"
                >
                  <SuccessState
                    title={copy.checkout.confirmedTitle}
                    subtitle={`${copy.checkout.confirmedSubtitlePrefix} ${confirmedResult.appointment.bookingCode}.`}
                  >
                    <View className="w-full gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                      <View className="flex-row items-start justify-between gap-3">
                        <Text className="shrink-0 text-[12px] text-[#64748B]">Date & Time</Text>
                        <Text className="flex-1 text-right text-[12px] font-semibold leading-4 text-[#0F172A]">
                          {formatDateDisplay(confirmedResult.appointment.appointmentDate)} •{' '}
                          {confirmedResult.appointment.slotLabel}
                        </Text>
                      </View>
                      <View className="flex-row items-start justify-between gap-3">
                        <Text className="shrink-0 text-[12px] text-[#64748B]">Collection</Text>
                        <Text className="flex-1 text-right text-[12px] font-semibold leading-4 text-[#0F172A]">
                          {formatCollectionMethodLabel(confirmedResult.appointment.collectionMethod)}
                        </Text>
                      </View>
                      <View className="flex-row items-start justify-between gap-3">
                        <Text className="shrink-0 text-[12px] text-[#64748B]">Payment Status</Text>
                        <Text className="flex-1 text-right text-[12px] font-semibold leading-4 text-[#059669]">
                          {confirmedResult.payment.status === 'PAY_AT_CENTRE'
                            ? copy.checkout.payAtCentreLabel
                            : copy.checkout.paidDemoLabel}
                        </Text>
                      </View>
                      <View className="flex-row items-start justify-between gap-3">
                        <Text className="shrink-0 text-[12px] text-[#64748B]">Reference</Text>
                        <Text className="flex-1 text-right text-[12px] font-semibold leading-4 text-[#0F4C81]">
                          {confirmedResult.payment.transactionRef}
                        </Text>
                      </View>
                    </View>

                    <Text className="mt-3 text-center text-[11px] leading-4 text-[#94A3B8]">
                      {confirmedResult.payment.disclaimer}
                    </Text>

                    <View className="mt-5 w-full gap-3">
                      <Button
                        title={copy.actions.viewBooking}
                        size="lg"
                        fullWidth
                        onPress={() => {
                          const id = confirmedResult.appointment.id;
                          setConfirmedResult(null);
                          router.replace(`/appointment/${id}`);
                        }}
                      />
                      <Button
                        title={copy.actions.backToHome}
                        variant="outline"
                        size="md"
                        fullWidth
                        onPress={() => {
                          setConfirmedResult(null);
                          router.replace('/(tabs)/home');
                        }}
                      />
                    </View>
                  </SuccessState>
                </ScrollView>
              </View>
            </View>
          </Modal>
        </SafeAreaView>
      );
    }

    return (
      <SafeAreaView className="flex-1 bg-[#F6F8FB]">
        <ScreenHeader title={copy.checkout.title} />
        <View className="flex-1 justify-center p-5">
          <EmptyState
            icon={<CreditCard size={28} color={colors.primary} />}
            title="No Booking to Review"
            description="Choose your diagnostic tests and an appointment slot first."
            actionLabel={copy.actions.exploreTests}
            onAction={() => router.replace('/(tabs)/tests')}
          />
        </View>
      </SafeAreaView>
    );
  }

  const activePricing =
    bookingDraft.collectionMethod === 'HOME_COLLECTION'
      ? summary.pricingHomeCollection
      : summary.pricingCentreVisit;

  const onConfirmPayment = async (values: CheckoutPaymentFormValues) => {
    if (!patient || createBooking.isPending) return;
    try {
      const paymentDetailsLabel =
        values.method === 'UPI'
          ? values.upiId
          : values.method === 'CARD'
          ? `Demo Card •••• ${values.cardLast4}`
          : 'Pay at ClarityLab Reception';

      const result = await createBooking.mutateAsync({
        patientId: patient.id,
        patientSnapshot: bookingDraft.patientSnapshot,
        testIds: summary.items.map((t) => t.id),
        appointmentDate: bookingDraft.appointmentDate,
        slotId: bookingDraft.slotId,
        slotLabel: bookingDraft.slotLabel,
        collectionMethod: bookingDraft.collectionMethod,
        paymentMethod: values.method,
        paymentDetailsLabel,
        notes: bookingDraft.notes,
      });

      setConfirmedResult(result);
      await clearCart();
    } catch (error) {
      showToast(
        getErrorMessage(
          error,
          selectedMethod === 'CASH_AT_CENTRE'
            ? copy.errors.bookingFailed
            : copy.errors.paymentUnverified
        ),
        'error'
      );
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F6F8FB]">
      <ScreenHeader title={copy.checkout.title} subtitle={copy.checkout.subtitle} />

      <ScrollView className="flex-1" contentContainerClassName="p-4 pb-10 gap-4">
        <View className="flex-row items-start gap-2.5 rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] p-3.5">
          <Info size={18} color={colors.info} style={{ marginTop: 1 }} />
          <View className="flex-1">
            <Text className="text-[13px] font-bold text-[#075985]">
              {copy.checkout.demoNoticeTitle}
            </Text>
            <Text className="mt-0.5 text-[12px] leading-4 text-[#075985]">
              {copy.checkout.demoNoticeBody}
            </Text>
          </View>
        </View>

        <Card>
          <View className="flex-row flex-wrap items-center justify-between gap-2">
            <Text className="text-[15px] font-bold text-[#0F172A]">
              {copy.checkout.reviewHeading}
            </Text>
            <Badge
              label={formatCollectionMethodLabel(bookingDraft.collectionMethod)}
              tone="teal"
            />
          </View>

          <View className="mt-4 gap-3">
            <View className="flex-row items-start justify-between gap-3">
              <Text className="shrink-0 text-[13px] text-[#64748B]">Patient</Text>
              <Text className="flex-1 text-right text-[13px] font-semibold text-[#0F172A]">
                {bookingDraft.patientSnapshot.fullName} ({bookingDraft.patientSnapshot.age}y)
              </Text>
            </View>
            <View className="flex-row items-start justify-between gap-3">
              <Text className="shrink-0 text-[13px] text-[#64748B]">Mobile</Text>
              <Text className="flex-1 text-right text-[13px] font-semibold text-[#0F172A]">
                {formatPhoneDisplay(bookingDraft.patientSnapshot.phone)}
              </Text>
            </View>
            <View className="flex-row items-start justify-between gap-3">
              <Text className="shrink-0 text-[13px] text-[#64748B]">Date & Time</Text>
              <Text className="flex-1 text-right text-[13px] font-semibold text-[#0F172A]">
                {formatDateDisplay(bookingDraft.appointmentDate)} • {bookingDraft.slotLabel}
              </Text>
            </View>
            {bookingDraft.patientSnapshot.address ? (
              <View className="flex-row items-start justify-between gap-3">
                <Text className="shrink-0 text-[13px] text-[#64748B]">Address</Text>
                <Text className="flex-1 text-right text-[12px] font-medium leading-4 text-[#334155]">
                  {bookingDraft.patientSnapshot.address}
                </Text>
              </View>
            ) : null}
          </View>
        </Card>

        <PriceSummaryCard pricing={activePricing} itemCount={summary.itemCount} />

        <Card>
          <Text className="mb-3 text-[15px] font-bold text-[#0F172A]">
            {copy.checkout.paymentHeading}
          </Text>

          <Controller
            control={control}
            name="method"
            render={({ field: { value, onChange } }) => (
              <View className="gap-2.5">
                {PAYMENT_OPTIONS.map((opt) => {
                  const active = value === opt.method;
                  const Icon = opt.icon;
                  return (
                    <Pressable
                      key={opt.method}
                      onPress={() => onChange(opt.method)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: active }}
                      className={`flex-row items-center rounded-2xl border p-3.5 ${
                        active
                          ? 'border-[#0F4C81] bg-[#EFF6FF]'
                          : 'border-[#E2E8F0] bg-white'
                      }`}
                    >
                      <View className="mr-3 h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white">
                        <Icon size={19} color={active ? colors.primary : colors.inkMuted} />
                      </View>
                      <View className="flex-1 pr-2">
                        <Text className="text-[14px] font-bold text-[#0F172A]">{opt.title}</Text>
                        <Text className="text-[12px] text-[#64748B]">{opt.subtitle}</Text>
                      </View>
                      <View
                        className={`h-5 w-5 items-center justify-center rounded-full border-2 ${
                          active ? 'border-[#0F4C81]' : 'border-[#CBD5E1]'
                        }`}
                      >
                        {active ? <View className="h-2.5 w-2.5 rounded-full bg-[#0F4C81]" /> : null}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )}
          />

          {selectedMethod === 'UPI' ? (
            <View className="mt-4">
              <Controller
                control={control}
                name="upiId"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Demo UPI ID *"
                    placeholder="patient@demoupi"
                    autoCapitalize="none"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.upiId?.message}
                    helperText="Used for sample verification only — no payment request is sent."
                  />
                )}
              />
            </View>
          ) : null}

          {selectedMethod === 'CARD' ? (
            <View className="mt-4">
              <Controller
                control={control}
                name="cardLast4"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Demo Card Last 4 Digits *"
                    placeholder="4242"
                    keyboardType="number-pad"
                    maxLength={4}
                    value={value}
                    onBlur={onBlur}
                    onChangeText={(txt) => onChange(txt.replace(/\D/g, '').slice(0, 4))}
                    error={errors.cardLast4?.message}
                    helperText="Enter any 4 sample digits. Do not enter real card numbers."
                  />
                )}
              />
            </View>
          ) : null}
        </Card>
      </ScrollView>

      <View style={floatingShadow} className="border-t border-[#E2E8F0] bg-white px-4 py-3">
        <Button
          title={
            selectedMethod === 'CASH_AT_CENTRE'
              ? `${copy.actions.confirmBooking} (${formatCurrency(activePricing.totalAmount)})`
              : `${copy.actions.payNow} • ${formatCurrency(activePricing.totalAmount)}`
          }
          variant="teal"
          size="lg"
          fullWidth
          loading={createBooking.isPending}
          onPress={handleSubmit(onConfirmPayment)}
        />
      </View>
    </SafeAreaView>
  );
}
