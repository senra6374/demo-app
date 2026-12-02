import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Building2,
  Calendar,
  FileCheck2,
  FlaskConical,
  Home,
  Play,
  Sparkles,
  XCircle,
} from 'lucide-react-native';
import { appConfig } from '@/config/appConfig';
import { copy } from '@/content/copy';
import {
  useAdvanceLabStageDemo,
  useAppointmentDetail,
  useCancelAppointment,
} from '@/hooks/useAppointments';
import { getErrorMessage } from '@/models/errors';
import { useToast } from '@/providers/ToastProvider';
import { canCancelAppointment, getNextLabStage } from '@/services/labWorkflowService';
import { colors } from '@/theme/tokens';
import {
  formatCollectionMethodLabel,
  formatCurrency,
  formatDateDisplay,
  formatGenderLabel,
  formatPaymentMethodLabel,
  formatPhoneDisplay,
} from '@/utils/formatters';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorState } from '@/components/ui/ErrorState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { CardSkeleton } from '@/components/ui/Skeleton';
import {
  AppointmentStatusBadge,
  PaymentStatusBadge,
} from '@/components/domain/AppointmentStatusBadge';
import { LabTimeline } from '@/components/domain/LabTimeline';

export default function AppointmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { showToast } = useToast();

  const { data: appointment, isLoading, isError, refetch } = useAppointmentDetail(id);
  const advanceStage = useAdvanceLabStageDemo();
  const cancelMutation = useCancelAppointment();
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-[#F6F8FB]">
        <ScreenHeader title="Booking Details" />
        <View className="p-4">
          <CardSkeleton />
          <CardSkeleton />
        </View>
      </SafeAreaView>
    );
  }

  if (isError || !appointment) {
    return (
      <SafeAreaView className="flex-1 bg-[#F6F8FB]">
        <ScreenHeader title="Booking Details" />
        <View className="p-4">
          <ErrorState
            title="Unable to load booking"
            message={copy.errors.bookingLoadFailed}
            onRetry={() => refetch()}
          />
        </View>
      </SafeAreaView>
    );
  }

  const nextStage = getNextLabStage(appointment.currentLabStage);
  const isCancelable = canCancelAppointment(appointment);
  const isReportReady =
    appointment.currentLabStage === 'REPORT_READY' && Boolean(appointment.reportId);

  const handleAdvance = async (jumpToReady = false) => {
    try {
      const updated = await advanceStage.mutateAsync({
        appointmentId: appointment.id,
        targetStage: jumpToReady ? 'REPORT_READY' : undefined,
      });
      showToast(
        updated.currentLabStage === 'REPORT_READY'
          ? 'Your report is verified and ready to view.'
          : 'Lab tracking stage updated.',
        'success'
      );
    } catch (error) {
      showToast(getErrorMessage(error), 'error');
    }
  };

  const handleCancel = async () => {
    setConfirmCancelOpen(false);
    try {
      await cancelMutation.mutateAsync(appointment.id);
      showToast('Your booking has been cancelled.', 'info');
    } catch (error) {
      showToast(getErrorMessage(error), 'error');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F6F8FB]">
      <ScreenHeader
        title={appointment.bookingCode}
        subtitle="Booking Details & Sample Progress"
      />

      <ScrollView className="flex-1" contentContainerClassName="p-4 pb-10 gap-4">
        {/* Booking & Patient Summary */}
        <Card>
          <View className="flex-row flex-wrap items-center justify-between gap-2">
            <View className="flex-row items-center gap-2">
              {appointment.collectionMethod === 'HOME_COLLECTION' ? (
                <Home size={17} color={colors.teal} />
              ) : (
                <Building2 size={17} color={colors.primary} />
              )}
              <Text className="text-[14px] font-bold text-[#0F172A]">
                {formatCollectionMethodLabel(appointment.collectionMethod)}
              </Text>
            </View>
            <View className="flex-row flex-wrap items-center gap-2">
              <PaymentStatusBadge status={appointment.paymentStatus} />
              <AppointmentStatusBadge status={appointment.status} />
            </View>
          </View>

          <View className="mt-3 gap-2 border-t border-[#F1F5F9] pt-3">
            <View className="flex-row items-start gap-2">
              <Calendar size={15} color={colors.inkMuted} style={{ marginTop: 2 }} />
              <Text className="flex-1 text-[13px] font-semibold text-[#0F172A]">
                {formatDateDisplay(appointment.appointmentDate)} • {appointment.slotLabel}
              </Text>
            </View>
            <Text className="text-[13px] text-[#475569]">
              Patient: {appointment.patientSnapshot.fullName} ({appointment.patientSnapshot.age}y,{' '}
              {formatGenderLabel(appointment.patientSnapshot.gender)}) •{' '}
              {formatPhoneDisplay(appointment.patientSnapshot.phone)}
            </Text>
            {appointment.patientSnapshot.address ? (
              <Text className="text-[12px] leading-4 text-[#64748B]">
                Address: {appointment.patientSnapshot.address}
              </Text>
            ) : null}
          </View>
        </Card>

        {/* Report Ready Next Step */}
        {isReportReady && appointment.reportId ? (
          <Card className="border-[#A7F3D0] bg-[#ECFDF5]">
            <View className="flex-row items-center gap-3">
              <View className="h-12 w-12 items-center justify-center rounded-2xl bg-white">
                <FileCheck2 size={24} color={colors.success} />
              </View>
              <View className="flex-1">
                <Text className="text-[16px] font-bold text-[#065F46]">
                  Your Report Is Ready
                </Text>
                <Text className="mt-1 text-[12px] text-[#047857]">
                  Verified by our pathologist and ready to view or download.
                </Text>
              </View>
            </View>
            <View className="mt-4">
              <Button
                title={copy.actions.viewReport}
                variant="teal"
                fullWidth
                onPress={() => router.push(`/report/${appointment.reportId}`)}
              />
            </View>
          </Card>
        ) : null}

        {/* 7-Stage Sample & Lab Progress */}
        {appointment.status !== 'CANCELLED' ? (
          <Card>
            <View className="mb-4 flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <FlaskConical size={18} color={colors.primary} />
                <Text className="text-[16px] font-bold text-[#0F172A]">
                  Sample & Lab Progress
                </Text>
              </View>
              <Badge label="7 Steps" tone="teal" />
            </View>

            <LabTimeline
              timeline={appointment.labTimeline}
              currentStage={appointment.currentLabStage}
            />
          </Card>
        ) : (
          <Card className="border-[#FECACA] bg-[#FEF2F2]">
            <View className="flex-row items-center gap-3">
              <XCircle size={22} color={colors.danger} />
              <View className="flex-1">
                <Text className="text-[15px] font-bold text-[#991B1B]">
                  Booking Cancelled
                </Text>
                <Text className="mt-1 text-[12px] leading-4 text-[#B91C1C]">
                  {appointment.paymentStatus === 'REFUND_SIMULATED'
                    ? 'A demo refund has been recorded for this booking.'
                    : 'Your slot was released before sample collection.'}
                </Text>
              </View>
            </View>
          </Card>
        )}

        {/* Demo Controls */}
        {appConfig.DEMO_FEATURES_ENABLED &&
        appointment.status !== 'CANCELLED' &&
        nextStage !== null ? (
          <View className="rounded-2xl border border-dashed border-[#0D9488] bg-[#F0FDFA] p-4">
            <View className="flex-row items-center gap-2">
              <Sparkles size={16} color={colors.teal} />
              <Text className="text-[13px] font-bold text-[#0F766E]">
                Demo Controls: Lab Progress
              </Text>
            </View>
            <Text className="mt-1 text-[12px] leading-4 text-[#115E59]">
              Move this booking through the lab stages to preview live tracking and report
              publication.
            </Text>
            <View className="mt-3 flex-row gap-3">
              <View className="flex-1">
                <Button
                  title="Next Stage"
                  variant="teal"
                  size="sm"
                  fullWidth
                  loading={advanceStage.isPending}
                  leftIcon={<Play size={14} color="#FFFFFF" />}
                  onPress={() => handleAdvance(false)}
                />
              </View>
              <View className="flex-1">
                <Button
                  title="Mark Report Ready"
                  variant="outline"
                  size="sm"
                  fullWidth
                  loading={advanceStage.isPending}
                  onPress={() => handleAdvance(true)}
                />
              </View>
            </View>
          </View>
        ) : null}

        {/* Selected Tests & Payment Breakdown */}
        <Card>
          <Text className="mb-3 text-[16px] font-bold text-[#0F172A]">
            Booked Tests & Payment
          </Text>
          <View className="gap-3">
            {appointment.testSnapshots.map((t) => (
              <View key={t.id} className="flex-row items-center justify-between gap-2">
                <View className="flex-1">
                  <Text className="text-[13px] font-semibold text-[#0F172A]">{t.name}</Text>
                  <Text className="text-[11px] text-[#64748B]">{t.sampleType}</Text>
                </View>
                <Text className="text-[13px] font-bold text-[#0F172A]">
                  {formatCurrency(t.price)}
                </Text>
              </View>
            ))}

            <View className="my-1 border-t border-[#E2E8F0]" />

            {appointment.pricing.discountAmount > 0 ? (
              <View className="flex-row justify-between">
                <Text className="text-[12px] text-[#059669]">Bundle Savings</Text>
                <Text className="text-[12px] font-semibold text-[#059669]">
                  -{formatCurrency(appointment.pricing.discountAmount)}
                </Text>
              </View>
            ) : null}

            <View className="flex-row justify-between">
              <Text className="text-[12px] text-[#64748B]">Sample Collection</Text>
              <Text className="text-[12px] font-semibold text-[#0F172A]">
                {appointment.pricing.homeCollectionFee > 0
                  ? formatCurrency(appointment.pricing.homeCollectionFee)
                  : 'FREE'}
              </Text>
            </View>

            <View className="flex-row justify-between pt-1">
              <Text className="text-[14px] font-bold text-[#0F172A]">
                Total ({formatPaymentMethodLabel(appointment.paymentMethod)})
              </Text>
              <Text className="text-[16px] font-bold text-[#0F4C81]">
                {formatCurrency(appointment.pricing.totalAmount)}
              </Text>
            </View>
          </View>
        </Card>

        {isCancelable ? (
          <View className="gap-2">
            <Text className="px-1 text-[12px] leading-4 text-[#64748B]">
              {copy.appointments.rescheduleNote}
            </Text>
            <Button
              title={copy.appointments.cancelConfirm}
              variant="danger"
              size="md"
              fullWidth
              loading={cancelMutation.isPending}
              onPress={() => setConfirmCancelOpen(true)}
            />
          </View>
        ) : null}
      </ScrollView>

      <ConfirmDialog
        visible={confirmCancelOpen}
        onClose={() => setConfirmCancelOpen(false)}
        title={copy.appointments.cancelTitle}
        description={copy.appointments.cancelDesc}
        icon={<XCircle size={26} color={colors.danger} />}
        confirmLabel={copy.appointments.cancelConfirm}
        cancelLabel={copy.appointments.keepBooking}
        confirmVariant="danger"
        loading={cancelMutation.isPending}
        onConfirm={handleCancel}
      />
    </SafeAreaView>
  );
}
