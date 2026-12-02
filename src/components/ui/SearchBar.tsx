import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Search, X } from 'lucide-react-native';
import { colors } from '@/theme/tokens';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onSubmit?: () => void;
  showActionButton?: boolean;
  actionLabel?: string;
  accessibilityLabel?: string;
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search tests, profiles, or conditions',
  onSubmit,
  showActionButton = false,
  actionLabel = 'Search',
  accessibilityLabel = 'Search diagnostic tests',
}: SearchBarProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View
      className={`min-h-[48px] flex-row items-center rounded-2xl border px-4 ${
        focused
          ? 'border-[#0F4C81] bg-white'
          : 'border-[#E2E8F0] bg-[#F8FAFC]'
      }`}
    >
      <Search size={18} color={focused ? colors.primary : colors.inkMuted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        returnKeyType="search"
        placeholder={placeholder}
        placeholderTextColor={colors.inkSubtle}
        accessibilityLabel={accessibilityLabel}
        className="ml-3 flex-1 py-3 text-[14px] text-[#0F172A]"
      />
      {value.length > 0 ? (
        <Pressable
          onPress={() => onChangeText('')}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={8}
          className="ml-2 h-7 w-7 items-center justify-center rounded-full bg-[#E2E8F0]"
        >
          <X size={14} color={colors.inkSecondary} />
        </Pressable>
      ) : null}
      {showActionButton && onSubmit ? (
        <Pressable
          onPress={onSubmit}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          className="ml-2 rounded-xl bg-[#0F4C81] px-3 py-2"
        >
          <Text className="text-[12px] font-semibold text-white">{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
