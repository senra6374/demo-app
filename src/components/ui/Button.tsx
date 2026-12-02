import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { colors } from '@/theme/tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'teal' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  className?: string;
  accessibilityLabel?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, { container: string; text: string; spinner: string }> = {
  primary: {
    container: 'bg-[#0F4C81] border border-[#0F4C81]',
    text: 'text-white',
    spinner: '#FFFFFF',
  },
  secondary: {
    container: 'bg-[#EFF6FF] border border-[#BFDBFE]',
    text: 'text-[#0F4C81]',
    spinner: colors.primary,
  },
  teal: {
    container: 'bg-[#0D9488] border border-[#0D9488]',
    text: 'text-white',
    spinner: '#FFFFFF',
  },
  outline: {
    container: 'bg-white border border-[#CBD5E1]',
    text: 'text-[#0F172A]',
    spinner: colors.primary,
  },
  ghost: {
    container: 'bg-transparent border border-transparent',
    text: 'text-[#0F4C81]',
    spinner: colors.primary,
  },
  danger: {
    container: 'bg-[#FEF2F2] border border-[#FECACA]',
    text: 'text-[#DC2626]',
    spinner: colors.danger,
  },
};

const SIZE_CLASSES: Record<ButtonSize, { container: string; text: string }> = {
  sm: { container: 'min-h-[40px] px-3 py-2 rounded-xl', text: 'text-[13px]' },
  md: { container: 'min-h-[48px] px-4 py-3 rounded-xl', text: 'text-[14px]' },
  lg: { container: 'min-h-[52px] px-5 py-3 rounded-2xl', text: 'text-[15px]' },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  className = '',
  accessibilityLabel,
}: ButtonProps) {
  const v = VARIANT_CLASSES[variant];
  const s = SIZE_CLASSES[size];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => ({
        opacity: isDisabled ? 0.5 : pressed ? 0.88 : 1,
        transform: [{ scale: pressed && !isDisabled ? 0.985 : 1 }],
      })}
      className={`flex-row items-center justify-center ${v.container} ${s.container} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
    >
      {loading ? (
        <ActivityIndicator size="small" color={v.spinner} />
      ) : (
        <View className="flex-row items-center justify-center gap-2">
          {leftIcon}
          <Text numberOfLines={1} className={`font-semibold tracking-tight ${v.text} ${s.text}`}>
            {title}
          </Text>
          {rightIcon}
        </View>
      )}
    </Pressable>
  );
}
