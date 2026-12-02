import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { colors } from '@/theme/tokens';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  rightAction?: React.ReactNode;
}

export function ScreenHeader({
  title,
  subtitle,
  showBack = true,
  onBack,
  rightAction,
}: ScreenHeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/home');
    }
  };

  return (
    <View className="min-h-[60px] flex-row items-center justify-between border-b border-[#E2E8F0] bg-white px-4 py-3">
      <View className="flex-1 flex-row items-center">
        {showBack ? (
          <Pressable
            onPress={handleBack}
            accessibilityLabel="Go back"
            accessibilityRole="button"
            style={({ pressed }) => ({ opacity: pressed ? 0.75 : 1 })}
            className="mr-3 h-11 w-11 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC]"
          >
            <ArrowLeft size={20} color={colors.ink} />
          </Pressable>
        ) : null}
        <View className="flex-1 pr-2">
          <Text numberOfLines={1} className="text-[18px] font-bold tracking-tight text-[#0F172A]">
            {title}
          </Text>
          {subtitle ? (
            <Text numberOfLines={1} className="mt-0.5 text-[12px] font-medium text-[#64748B]">
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      {rightAction ? <View className="ml-2">{rightAction}</View> : null}
    </View>
  );
}
