import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

export interface DateOption {
  isoDate: string;
  dayName: string;
  dateLabel: string;
}

interface DateSelectorProps {
  options: DateOption[];
  selectedDate: string;
  onSelect: (isoDate: string) => void;
}

export function DateSelector({ options, selectedDate, onSelect }: DateSelectorProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-2 pb-1"
    >
      {options.map((d, idx) => {
        const active = selectedDate === d.isoDate;
        const [monthPart, dayPart] = d.dateLabel.split(' ');
        const isToday = idx === 0;

        return (
          <Pressable
            key={d.isoDate}
            onPress={() => onSelect(d.isoDate)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${d.dayName}, ${d.dateLabel}`}
            style={({ pressed }) => ({
              opacity: pressed ? 0.88 : 1,
              transform: [{ scale: pressed ? 0.97 : 1 }],
            })}
            className={`min-h-[82px] w-[76px] items-center justify-center rounded-2xl border px-2 py-3 ${
              active ? 'border-[#0F4C81] bg-[#0F4C81]' : 'border-[#E2E8F0] bg-white'
            }`}
          >
            <Text
              className={`text-[11px] font-semibold uppercase tracking-wide ${
                active ? 'text-[#DBEAFE]' : 'text-[#64748B]'
              }`}
            >
              {isToday ? 'Today' : d.dayName}
            </Text>
            <Text
              className={`mt-1 text-[18px] font-bold ${
                active ? 'text-white' : 'text-[#0F172A]'
              }`}
            >
              {dayPart ?? d.dateLabel}
            </Text>
            <View className="mt-1">
              <Text
                className={`text-[11px] font-medium ${
                  active ? 'text-[#BFDBFE]' : 'text-[#64748B]'
                }`}
              >
                {monthPart ?? ''}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
