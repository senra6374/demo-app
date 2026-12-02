import React from 'react';
import { Text, View } from 'react-native';
import { Button } from './Button';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View className="items-center justify-center rounded-3xl border border-[#E2E8F0] bg-white px-6 py-10">
      <View className="mb-4 h-16 w-16 items-center justify-center rounded-2xl bg-[#EFF6FF]">
        {icon}
      </View>
      <Text className="text-center text-[18px] font-bold text-[#0F172A]">{title}</Text>
      <Text className="mt-2 max-w-[280px] text-center text-[14px] leading-5 text-[#64748B]">
        {description}
      </Text>
      {actionLabel && onAction ? (
        <View className="mt-6">
          <Button title={actionLabel} onPress={onAction} size="md" />
        </View>
      ) : null}
    </View>
  );
}
