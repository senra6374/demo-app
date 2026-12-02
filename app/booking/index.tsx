import React, { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowRight,
  Building2,
  Calendar,
  Check,
  Clock,
  Home,
  MapPin,
  Phone,
  ShoppingBag,
  User,
} from 'lucide-react-native';
import { DEMO_CENTRE_INFO } from '@/data/mock/centreInfo';
import { pricingConfig } from '@/config/pricingConfig';
import { copy } from '@/content/copy';
import { useAvailableSlots } from '@/hooks/useAppointments';
import { CollectionMethod } from '@/models/appointment';
import { Gender } from '@/models/patient';
import { useAuth } from '@/providers/AuthProvider';
import { useCart } from '@/providers/CartProvider';
import { useToast } from '@/providers/ToastProvider';
import { BookingFormValues, bookingFormSchema } from '@/schemas/bookingSchemas';
import { getBookableDates } from '@/services/slotService';
import { colors, floatingShadow } from '@/theme/tokens';
import { calculateAge, formatCurrency } from '@/utils/formatters';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import { DateSelector } from '@/components/domain/DateSelector';
import { PriceSummaryCard } from '@/components/domain/PriceSummaryCard';
import { TimeSlotSelector } from '@/components/domain/TimeSlotSelector';

const STEPS = [
  { id: 1, title: 'Patient Details' },
  { id: 2, title: 'Date, Slot & Collection' },
] as const;

const GENDERS: ReadonlyArray<{ key: Gender; label: string }> = [
  { key: 'MALE', label: 'Male' },
  { key: 'FEMALE', label: 'Female' },
  { key: 'OTHER', label: 'Other' },
];

export default function BookingScreen() {
  const router = useRouter();
  const { patient } = useAuth();
  const { summary, bookingDraft, setBookingDraft } = useCart();
  const { showToast } = useToast();

  const dateOptions = useMemo(() => getBookableDates(), []);
  const [step, setStep] = useState<1 | 2>(1);

  const {
    control,
    watch,
    setValue,
    trigger,
    getValues,
    handleSubmit,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      appointmentDate: bookingDraft?.appointmentDate || dateOptions[0]?.isoDate || '',
      slotId: bookingDraft?.slotId || '',
      collectionMethod: bookingDraft?.collectionMethod || 'CENTRE_VISIT',
      patientName: bookingDraft?.patientSnapshot.fullName || patient?.fullName || '',
      patientPhone: bookingDraft?.patientSnapshot.phone || patient?.phone || '',
      patientAge: bookingDraft?.patientSnapshot.age
        ? String(bookingDraft.patientSnapshot.age)
        : patient
        ? String(calculateAge(patient.dateOfBirth))
        : '30',
      patientGender: bookingDraft?.patientSnapshot.gender || patient?.gender || 'MALE',
      collectionAddress: bookingDraft?.patientSnapshot.address || patient?.address || '',
      notes: bookingDraft?.notes || '',
    },
  });

  const selectedDate = watch('appointmentDate');
  const selectedMethod = watch('collectionMethod');
  const selectedSlotId = watch('slotId');

  const { data: slots = [], isLoading: loadingSlots } = useAvailableSlots(
    selectedDate,
    selectedMethod
  );

  const activePricing =
    selectedMethod === 'HOME_COLLECTION'
      ? summary.pricingHomeCollection
      : summary.pricingCentreVisit;

  const saveDraftProgress = () => {
    const vals = getValues();
    const slotObj = slots.find((s) => s.id === vals.slotId);
    setBookingDraft({
      appointmentDate: vals.appointmentDate,
      slotId: vals.slotId,
      slotLabel: slotObj?.label ?? bookingDraft?.slotLabel ?? '',
      collectionMethod: vals.collectionMethod,
      patientSnapshot: {
        fullName: vals.patientName.trim(),
        phone: vals.patientPhone,
        age: Number(vals.patientAge) || 30,
        gender: vals.patientGender,
        address:
          vals.collectionMethod === 'HOME_COLLECTION'
            ? vals.collectionAddress?.trim()
            : undefined,
      },
      notes: vals.notes?.trim() || undefined,
    });
  };

  if (summary.itemCount === 0) {
    return (
      <SafeAreaView className="flex-1 bg-[#F6F8FB]">
        <ScreenHeader title={copy.booking.title} />
        <View className="flex-1 justify-center p-5">
          <EmptyState
            icon={<ShoppingBag size={28} color={colors.primary} />}
            title={copy.cart.emptyTitle}
            description={copy.cart.emptyDesc}
            actionLabel={copy.actions.exploreTests}
            onAction={() => router.replace('/(tabs)/tests')}
          />
        </View>
      </SafeAreaView>
    );
  }

  const handleBack = () => {
    saveDraftProgress();
    if (step === 2) {
      setStep(1);
      return;
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/cart');
    }
  };

  const handleNextStep = async () => {
    const valid = await trigger([
      'patientName',
      'patientPhone',
      'patientAge',
      'patientGender',
    ]);
    if (valid) {
      saveDraftProgress();
      setStep(2);
    }
  };

  const onSubmit = (values: BookingFormValues) => {
    const slotObj = slots.find((s) => s.id === values.slotId);
    if (!slotObj || !slotObj.isAvailable) {
      showToast('Please choose an available time slot to continue.', 'error');
      return;
    }

    setBookingDraft({
      appointmentDate: values.appointmentDate,
      slotId: values.slotId,
      slotLabel: slotObj.label,
      collectionMethod: values.collectionMethod,
      patientSnapshot: {
        fullName: values.patientName.trim(),
        phone: values.patientPhone,
        age: Number(values.patientAge),
        gender: values.patientGender,
        address:
          values.collectionMethod === 'HOME_COLLECTION'
            ? values.collectionAddress?.trim()
            : undefined,
      },
      notes: values.notes?.trim() || undefined,
    });

    router.push('/checkout');
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F6F8FB]">
      <ScreenHeader
        title={copy.booking.title}
        subtitle={`Step ${step} of 2 • ${summary.itemCount} test${summary.itemCount === 1 ? '' : 's'}`}
        onBack={handleBack}
      />

      {/* Stepper Indicator */}
      <View className="border-b border-[#E2E8F0] bg-white px-4 py-3">
        <View className="flex-row items-center justify-between">
          {STEPS.map((s, idx) => {
            const isCurrent = step === s.id;
            const isDone = step > s.id;
            const canTap = s.id <= step;

            return (
              <React.Fragment key={s.id}>
                <Pressable
                  disabled={!canTap}
                  onPress={() => canTap && setStep(s.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`Step ${s.id}: ${s.title}`}
                  className="flex-row items-center gap-2"
                >
                  <View
                    className={`h-6 w-6 items-center justify-center rounded-full ${
                      isDone
                        ? 'bg-[#059669]'
                        : isCurrent
                        ? 'bg-[#0F4C81]'
                        : 'bg-[#E2E8F0]'
                    }`}
                  >
                    {isDone ? (
                      <Check size={13} color="#FFFFFF" />
                    ) : (
                      <Text
                        className={`text-[11px] font-bold ${
                          isCurrent ? 'text-white' : 'text-[#64748B]'
                        }`}
                      >
                        {s.id}
                      </Text>
                    )}
                  </View>
                  <Text
                    className={`text-[13px] font-semibold ${
                      isCurrent
                        ? 'text-[#0F4C81]'
                        : isDone
                        ? 'text-[#059669]'
                        : 'text-[#64748B]'
                    }`}
                  >
                    {s.title}
                  </Text>
                </Pressable>
                {idx < STEPS.length - 1 ? (
                  <View
                    className={`mx-3 h-0.5 flex-1 rounded-full ${
                      step > s.id ? 'bg-[#059669]' : 'bg-[#E2E8F0]'
                    }`}
                  />
                ) : null}
              </React.Fragment>
            );
          })}
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="p-4 pb-10 gap-4"
          keyboardShouldPersistTaps="handled"
        >
          {/* Selected Tests Compact Summary */}
          <Card>
            <View className="flex-row items-center justify-between">
              <Text className="text-[14px] font-bold text-[#0F172A]">
                Selected Tests ({summary.itemCount})
              </Text>
              <Pressable
                onPress={() => {
                  saveDraftProgress();
                  router.push('/cart');
                }}
                accessibilityRole="button"
              >
                <Text className="text-[12px] font-semibold text-[#1565C0]">Edit selection</Text>
              </Pressable>
            </View>
            <Text numberOfLines={2} className="mt-1 text-[13px] leading-5 text-[#475569]">
              {summary.items.map((t) => t.name).join(' • ')}
            </Text>
          </Card>

          {/* STEP 1: Patient Details */}
          {step === 1 ? (
            <Card>
              <Text className="mb-1 text-[16px] font-bold text-[#0F172A]">
                {copy.booking.patientHeading}
              </Text>
              <Text className="mb-4 text-[12px] text-[#64748B]">
                {copy.booking.patientSubheading}
              </Text>

              <View className="gap-4">
                <Controller
                  control={control}
                  name="patientName"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Patient Full Name *"
                      placeholder="Enter patient's full name"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      error={errors.patientName?.message}
                      leftIcon={<User size={17} color={colors.inkMuted} />}
                    />
                  )}
                />

                <View className="flex-row gap-3">
                  <View className="flex-1">
                    <Controller
                      control={control}
                      name="patientPhone"
                      render={({ field: { onChange, onBlur, value } }) => (
                        <Input
                          label="Mobile Number *"
                          placeholder="10-digit number"
                          keyboardType="phone-pad"
                          maxLength={10}
                          value={value}
                          onBlur={onBlur}
                          onChangeText={(txt) => onChange(txt.replace(/\D/g, '').slice(0, 10))}
                          error={errors.patientPhone?.message}
                          leftIcon={<Phone size={16} color={colors.inkMuted} />}
                        />
                      )}
                    />
                  </View>

                  <View className="w-24">
                    <Controller
                      control={control}
                      name="patientAge"
                      render={({ field: { onChange, onBlur, value } }) => (
                        <Input
                          label="Age *"
                          placeholder="Years"
                          keyboardType="number-pad"
                          maxLength={3}
                          value={value}
                          onBlur={onBlur}
                          onChangeText={(txt) => onChange(txt.replace(/\D/g, '').slice(0, 3))}
                          error={errors.patientAge?.message}
                        />
                      )}
                    />
                  </View>
                </View>

                <View>
                  <Text className="mb-2 text-[13px] font-semibold text-[#334155]">Gender *</Text>
                  <Controller
                    control={control}
                    name="patientGender"
                    render={({ field: { value, onChange } }) => (
                      <SegmentedTabs items={GENDERS} value={value} onChange={onChange} />
                    )}
                  />
                </View>

                <Controller
                  control={control}
                  name="notes"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Notes for Collection Team (Optional)"
                      placeholder="e.g. Gate code, landmark, or accessibility note"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                    />
                  )}
                />
              </View>
            </Card>
          ) : null}

          {/* STEP 2: Date, Time Slot & Collection Option */}
          {step === 2 ? (
            <>
              <Card>
                <View className="mb-3 flex-row items-center gap-2">
                  <Calendar size={18} color={colors.primary} />
                  <Text className="text-[16px] font-bold text-[#0F172A]">
                    {copy.booking.dateHeading}
                  </Text>
                </View>

                <DateSelector
                  options={dateOptions}
                  selectedDate={selectedDate}
                  onSelect={(iso) => {
                    setValue('appointmentDate', iso, { shouldValidate: true });
                    setValue('slotId', '');
                  }}
                />

                <View className="mt-6 mb-3 flex-row items-center justify-between">
                  <View className="flex-row items-center gap-2">
                    <Clock size={18} color={colors.primary} />
                    <Text className="text-[16px] font-bold text-[#0F172A]">
                      {copy.booking.slotHeading}
                    </Text>
                  </View>
                  <Badge
                    label={selectedMethod === 'HOME_COLLECTION' ? 'Home Visit' : 'Centre Visit'}
                    tone="teal"
                  />
                </View>

                <TimeSlotSelector
                  slots={slots}
                  selectedSlotId={selectedSlotId}
                  loading={loadingSlots}
                  error={errors.slotId?.message}
                  onSelect={(id) => setValue('slotId', id, { shouldValidate: true })}
                />
              </Card>

              <Card>
                <Text className="mb-1 text-[16px] font-bold text-[#0F172A]">
                  {copy.booking.collectionHeading}
                </Text>
                <Text className="mb-4 text-[13px] text-[#64748B]">
                  {copy.booking.collectionSubheading}
                </Text>

                <Controller
                  control={control}
                  name="collectionMethod"
                  render={({ field: { value, onChange } }) => (
                    <View className="flex-row gap-3">
                      {(
                        [
                          {
                            key: 'CENTRE_VISIT' as CollectionMethod,
                            title: copy.booking.centreVisitTitle,
                            desc: copy.booking.centreVisitDesc,
                            feeText: 'FREE',
                            icon: Building2,
                          },
                          {
                            key: 'HOME_COLLECTION' as CollectionMethod,
                            title: copy.booking.homeCollectionTitle,
                            desc: copy.booking.homeCollectionDesc,
                            feeText:
                              summary.pricingHomeCollection.homeCollectionFee > 0
                                ? `+₹${pricingConfig.HOME_COLLECTION_FEE}`
                                : 'FREE',
                            icon: Home,
                          },
                        ] as const
                      ).map((opt) => {
                        const active = value === opt.key;
                        const Icon = opt.icon;
                        return (
                          <Pressable
                            key={opt.key}
                            onPress={() => {
                              onChange(opt.key);
                              setValue('slotId', '');
                            }}
                            accessibilityRole="button"
                            accessibilityState={{ selected: active }}
                            className={`flex-1 rounded-2xl border p-4 ${
                              active
                                ? 'border-[#0F4C81] bg-[#EFF6FF]'
                                : 'border-[#E2E8F0] bg-white'
                            }`}
                          >
                            <View className="flex-row items-center justify-between">
                              <Icon size={20} color={active ? colors.primary : colors.inkMuted} />
                              <Badge
                                label={opt.feeText}
                                tone={opt.feeText === 'FREE' ? 'teal' : 'neutral'}
                              />
                            </View>
                            <Text className="mt-3 text-[14px] font-bold text-[#0F172A]">
                              {opt.title}
                            </Text>
                            <Text className="mt-1 text-[12px] text-[#64748B]">{opt.desc}</Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  )}
                />

                {selectedMethod === 'CENTRE_VISIT' ? (
                  <View className="mt-4 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                    <Text className="text-[13px] font-bold text-[#0F172A]">
                      {DEMO_CENTRE_INFO.name}
                    </Text>
                    <Text className="mt-1 text-[12px] leading-4 text-[#475569]">
                      {DEMO_CENTRE_INFO.address}, {DEMO_CENTRE_INFO.city}
                    </Text>
                    <Text className="mt-1 text-[12px] font-medium text-[#0D9488]">
                      {DEMO_CENTRE_INFO.workingHours}
                    </Text>
                  </View>
                ) : (
                  <View className="mt-4">
                    <Controller
                      control={control}
                      name="collectionAddress"
                      render={({ field: { onChange, onBlur, value } }) => (
                        <Input
                          label="Collection Address *"
                          placeholder="Flat or house no., building, street, and landmark"
                          helperText="Our technician will arrive during your chosen slot."
                          multiline
                          value={value}
                          onBlur={onBlur}
                          onChangeText={onChange}
                          error={errors.collectionAddress?.message}
                          leftIcon={<MapPin size={17} color={colors.inkMuted} />}
                        />
                      )}
                    />
                  </View>
                )}
              </Card>

              <PriceSummaryCard pricing={activePricing} itemCount={summary.itemCount} />
            </>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      <View
        style={floatingShadow}
        className="flex-row items-center justify-between border-t border-[#E2E8F0] bg-white px-4 py-3"
      >
        <View>
          <Text className="text-[11px] font-medium text-[#64748B]">
            {selectedMethod === 'HOME_COLLECTION' ? 'Home Collection' : 'Centre Visit'}
          </Text>
          <Text className="text-[19px] font-bold text-[#0F4C81]">
            {formatCurrency(activePricing.totalAmount)}
          </Text>
        </View>

        {step === 1 ? (
          <Button
            title={copy.actions.selectDate}
            size="lg"
            onPress={handleNextStep}
            rightIcon={<ArrowRight size={17} color="#FFFFFF" />}
          />
        ) : (
          <Button
            title="Review Booking"
            size="lg"
            variant="teal"
            onPress={handleSubmit(onSubmit)}
            rightIcon={<ArrowRight size={17} color="#FFFFFF" />}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
