import React from 'react';
import { Text, View } from 'react-native';
import { Building2, Calendar, ChevronRight, Home } from 'lucide-react-native';
import { LAB_STAGE_META, LAB_STAGE_ORDER } from '@/data/mock/labStages';
import { Appointment } from '@/models/appointment';
import { colors } from '@/theme/tokens';
import { formatCurrency, formatDateDisplay } from '@/utils/formatters';
import { Card } from '@/components/ui/Card';
import { AppointmentStatusBadge, PaymentStatusBadge } from './AppointmentStatusBadge';

interface AppointmentCardProps {
  appointment: Appointment;
  onPress: () => void;
}

export function AppointmentCard({ appointment, onPress }: AppointmentCardProps) {
  const stageIdx = LAB_STAGE_ORDER.indexOf(appointment.currentLabStage);
  const stagePercent = Math.round(((stageIdx + 1) / LAB_STAGE_ORDER.length) * 100);
  const currentStageLabel = LAB_STAGE_META[appointment.currentLabStage].label;

  return (
    <Card
      onPress={onPress}
      accessibilityLabel={`Booking ${appointment.bookingCode}, ${formatDateDisplay(
        appointment.appointmentDate
      )}`}
      className="mb-3"
    >
      <View className="flex-row items-center justify-between gap-2">
        <Text className="text-[12px] font-bold tracking-wide text-[#0F4C81]">
          {appointment.bookingCode}
        </Text>
        <View className="flex-row items-center gap-2">
          <PaymentStatusBadge status={appointment.paymentStatus} />
          <AppointmentStatusBadge status={appointment.status} />
        </View>
      </View>

      <Text className="mt-3 text-[15px] font-bold leading-5 text-[#0F172A]">
        {appointment.testSnapshots.map((t) => t.name).join(', ')}
      </Text>

      <View className="mt-3 flex-row flex-wrap items-center gap-3">
        <View className="flex-row items-center gap-1">
          <Calendar size={14} color={colors.inkMuted} />
          <Text className="text-[12px] font-medium text-[#334155]">
            {formatDateDisplay(appointment.appointmentDate)} • {appointment.slotLabel}
          </Text>
        </View>
        <View className="flex-row items-center gap-1">
          {appointment.collectionMethod === 'HOME_COLLECTION' ? (
            <Home size={14} color={colors.teal} />
          ) : (
            <Building2 size={14} color={colors.primary} />
          )}
          <Text className="text-[12px] font-medium text-[#475569]">
            {appointment.collectionMethod === 'HOME_COLLECTION'
              ? 'Home Collection'
              : 'Centre Visit'}
          </Text>
        </View>
      </View>

      {appointment.status !== 'CANCELLED' ? (
        <View className="mt-3 rounded-xl bg-[#F8FAFC] p-3">
          <View className="flex-row items-center justify-between gap-2">
            <Text className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
              Sample Progress
            </Text>
            <Text className="text-[12px] font-semibold text-[#0D9488]">{currentStageLabel}</Text>
          </View>
          <View className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
            <View
              style={{ width: `${stagePercent}%` }}
              className={`h-full rounded-full ${
                appointment.currentLabStage === 'REPORT_READY'
                  ? 'bg-[#059669]'
                  : 'bg-[#0D9488]'
              }`}
            />
          </View>
        </View>
      ) : null}

      <View className="mt-3 flex-row items-center justify-between border-t border-[#F1F5F9] pt-3">
        <Text className="text-[15px] font-bold text-[#0F172A]">
          {formatCurrency(appointment.pricing.totalAmount)}
        </Text>
        <View className="flex-row items-center gap-1">
          <Text className="text-[13px] font-semibold text-[#1565C0]">View Details</Text>
          <ChevronRight size={16} color={colors.primaryInteractive} />
        </View>
      </View>
    </Card>
  );
}
