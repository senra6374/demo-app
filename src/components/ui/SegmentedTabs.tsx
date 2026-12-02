import React from 'react';
import { Pressable, Text, View } from 'react-native';

export interface SegmentedTabItem<T extends string> {
  key: T;
  label: string;
  count?: number;
}

interface SegmentedTabsProps<T extends string> {
  items: ReadonlyArray<SegmentedTabItem<T>>;
  value: T;
  onChange: (next: T) => void;
  className?: string;
}

export function SegmentedTabs<T extends string>({
  items,
  value,
  onChange,
  className = '',
}: SegmentedTabsProps<T>) {
  return (
    <View className={`flex-row rounded-2xl bg-[#F1F5F9] p-1 ${className}`}>
      {items.map((item) => {
        const active = value === item.key;
        const label =
          typeof item.count === 'number' ? `${item.label} (${item.count})` : item.label;

        return (
          <Pressable
            key={item.key}
            onPress={() => onChange(item.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={label}
            style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
            className={`min-h-[40px] flex-1 items-center justify-center rounded-xl px-2 py-2 ${
              active ? 'bg-white' : ''
            }`}
          >
            <Text
              numberOfLines={1}
              className={`text-[13px] font-semibold ${
                active ? 'text-[#0F4C81]' : 'text-[#64748B]'
              }`}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
