import React from 'react';
import { Pressable, View, ViewProps } from 'react-native';
import { cardShadow } from '@/theme/tokens';

interface CardProps extends ViewProps {
  children: React.ReactNode;
  onPress?: () => void;
  elevated?: boolean;
  className?: string;
  accessibilityLabel?: string;
}

export function Card({
  children,
  onPress,
  elevated = true,
  className = '',
  style,
  accessibilityLabel,
  ...props
}: CardProps) {
  const baseClass = `rounded-2xl border border-[#E2E8F0] bg-white p-4 ${className}`;
  const shadowStyle = elevated ? cardShadow : undefined;

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [
          shadowStyle,
          {
            opacity: pressed ? 0.92 : 1,
            transform: [{ scale: pressed ? 0.992 : 1 }],
          },
          style,
        ]}
        className={baseClass}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View style={[shadowStyle, style]} className={baseClass} {...props}>
      {children}
    </View>
  );
}
