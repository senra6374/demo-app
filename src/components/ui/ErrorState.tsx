import React from 'react';
import { Text, View } from 'react-native';
import { AlertCircle, RefreshCw } from 'lucide-react-native';
import { colors } from '@/theme/tokens';
import { Button } from './Button';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  retryLabel = 'Try Again',
}: ErrorStateProps) {
  return (
    <View className="items-center rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-6 py-8">
      <View className="mb-3 h-12 w-12 items-center justify-center rounded-2xl bg-white">
        <AlertCircle size={24} color={colors.danger} />
      </View>
      <Text className="text-center text-[16px] font-bold text-[#991B1B]">{title}</Text>
      <Text className="mt-1.5 text-center text-[13px] leading-5 text-[#B91C1C]">{message}</Text>
      {onRetry ? (
        <View className="mt-4">
          <Button
            title={retryLabel}
            variant="danger"
            size="sm"
            leftIcon={<RefreshCw size={14} color={colors.danger} />}
            onPress={onRetry}
          />
        </View>
      ) : null}
    </View>
  );
}
