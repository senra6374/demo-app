import React from 'react';
import { Text, View } from 'react-native';
import { Info } from 'lucide-react-native';
import { colors } from '@/theme/tokens';
import { Button } from './Button';

export function DemoBanner({ message }: { message: string }) {
  return (
    <View className="flex-row items-start rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] px-3.5 py-2.5">
      <Info size={16} color={colors.info} style={{ marginTop: 2, marginRight: 8 }} />
      <Text className="flex-1 text-[12px] leading-4 text-[#0369A1]">{message}</Text>
    </View>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <View className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4">
      <Text className="text-[13px] font-semibold text-[#DC2626]">{message}</Text>
      {onRetry ? (
        <View className="mt-3 self-start">
          <Button title="Try Again" onPress={onRetry} variant="danger" size="sm" />
        </View>
      ) : null}
    </View>
  );
}
