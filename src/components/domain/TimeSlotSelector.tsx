import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Sun, Sunrise, Sunset } from 'lucide-react-native';
import { TimeSlot } from '@/models/appointment';
import { colors } from '@/theme/tokens';
import { Skeleton } from '@/components/ui/Skeleton';

interface TimeSlotSelectorProps {
  slots: TimeSlot[];
  selectedSlotId: string;
  onSelect: (slotId: string) => void;
  loading?: boolean;
  error?: string;
}

const PERIOD_ORDER: Array<{
  key: TimeSlot['period'];
  label: string;
  icon: typeof Sunrise;
}> = [
  { key: 'MORNING', label: 'Morning', icon: Sunrise },
  { key: 'AFTERNOON', label: 'Afternoon', icon: Sun },
  { key: 'EVENING', label: 'Evening', icon: Sunset },
];

export function TimeSlotSelector({
  slots,
  selectedSlotId,
  onSelect,
  loading = false,
  error,
}: TimeSlotSelectorProps) {
  const grouped = useMemo(() => {
    return PERIOD_ORDER.map((period) => ({
      ...period,
      items: slots.filter((s) => s.period === period.key),
    })).filter((g) => g.items.length > 0);
  }, [slots]);

  if (loading) {
    return (
      <View className="gap-3">
        <Skeleton height={52} />
        <Skeleton height={52} />
        <Skeleton height={52} />
      </View>
    );
  }

  return (
    <View className="gap-4">
      {grouped.map((group) => {
        const PeriodIcon = group.icon;
        return (
          <View key={group.key}>
            <View className="mb-2 flex-row items-center gap-2">
              <PeriodIcon size={14} color={colors.inkMuted} />
              <Text className="text-[12px] font-bold uppercase tracking-wide text-[#64748B]">
                {group.label}
              </Text>
            </View>

            <View className="flex-row flex-wrap justify-between gap-y-2">
              {group.items.map((slot) => {
                const selected = selectedSlotId === slot.id;
                const disabled = !slot.isAvailable;

                return (
                  <Pressable
                    key={slot.id}
                    disabled={disabled}
                    onPress={() => onSelect(slot.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`${slot.label}, ${
                      slot.alreadyBookedByPatient
                        ? 'already booked by you'
                        : disabled
                        ? 'slot full'
                        : `${slot.remaining} available`
                    }`}
                    accessibilityState={{ selected, disabled }}
                    style={({ pressed }) => ({
                      opacity: disabled ? 0.58 : pressed ? 0.88 : 1,
                    })}
                    className={`min-h-[60px] w-[48.5%] justify-center rounded-2xl border px-3 py-2 ${
                      disabled
                        ? 'border-[#E2E8F0] bg-[#F1F5F9]'
                        : selected
                        ? 'border-[#0D9488] bg-[#F0FDFA]'
                        : 'border-[#E2E8F0] bg-white'
                    }`}
                  >
                    <Text
                      numberOfLines={1}
                      className={`text-[13px] font-bold ${
                        disabled
                          ? 'text-[#94A3B8]'
                          : selected
                          ? 'text-[#0F766E]'
                          : 'text-[#0F172A]'
                      }`}
                    >
                      {slot.label}
                    </Text>
                    <Text
                      numberOfLines={1}
                      className={`mt-1 text-[11px] font-medium ${
                        slot.alreadyBookedByPatient
                          ? 'text-[#DC2626]'
                          : disabled
                          ? 'text-[#94A3B8]'
                          : selected
                          ? 'text-[#0D9488]'
                          : 'text-[#64748B]'
                      }`}
                    >
                      {slot.alreadyBookedByPatient
                        ? 'Already booked'
                        : disabled
                        ? 'Unavailable'
                        : `${slot.remaining} spot${slot.remaining === 1 ? '' : 's'} left`}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        );
      })}

      {error ? (
        <Text accessibilityLiveRegion="polite" className="text-[12px] font-medium text-[#DC2626]">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
