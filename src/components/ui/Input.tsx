import React, { useState } from 'react';
import { Text, TextInput, TextInputProps, View } from 'react-native';
import { colors } from '@/theme/tokens';

interface InputProps extends TextInputProps {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
  containerClassName?: string;
}

export function Input({
  label,
  helperText,
  error,
  leftIcon,
  rightElement,
  containerClassName = '',
  editable = true,
  onFocus,
  onBlur,
  ...props
}: InputProps) {
  const [focused, setFocused] = useState(false);

  const borderStyle = !editable
    ? 'bg-[#F8FAFC] border-[#E2E8F0]'
    : error
    ? 'bg-white border-[#DC2626]'
    : focused
    ? 'bg-white border-[#0F4C81]'
    : 'bg-white border-[#CBD5E1]';

  return (
    <View className={`w-full ${containerClassName}`}>
      {label ? (
        <Text className="mb-2 text-[13px] font-semibold text-[#334155]">{label}</Text>
      ) : null}
      <View
        className={`min-h-[48px] flex-row items-center rounded-xl border px-4 ${borderStyle}`}
      >
        {leftIcon ? <View className="mr-3">{leftIcon}</View> : null}
        <TextInput
          editable={editable}
          placeholderTextColor={colors.inkSubtle}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          className="flex-1 py-3 text-[14px] text-[#0F172A]"
          {...props}
        />
        {rightElement ? <View className="ml-2">{rightElement}</View> : null}
      </View>
      {error ? (
        <Text accessibilityLiveRegion="polite" className="mt-1 text-[12px] font-medium text-[#DC2626]">
          {error}
        </Text>
      ) : helperText ? (
        <Text className="mt-1 text-[12px] text-[#64748B]">{helperText}</Text>
      ) : null}
    </View>
  );
}
