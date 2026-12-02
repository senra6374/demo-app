import React from 'react';
import { Pressable, Text } from 'react-native';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  leftIcon?: React.ReactNode;
}

export function Chip({ label, selected = false, onPress, leftIcon }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={({ pressed }) => ({
        opacity: pressed ? 0.85 : 1,
        transform: [{ scale: pressed ? 0.97 : 1 }],
      })}
      className={`min-h-[40px] flex-row items-center rounded-full border px-4 py-2 ${
        selected ? 'border-[#0F4C81] bg-[#0F4C81]' : 'border-[#E2E8F0] bg-white'
      }`}
    >
      {leftIcon ? <>{leftIcon}</> : null}
      <Text
        className={`text-[13px] font-semibold ${
          leftIcon ? 'ml-2' : ''
        } ${selected ? 'text-white' : 'text-[#334155]'}`}
      >
        {label}
      </Text>
    </Pressable>
  );
}
