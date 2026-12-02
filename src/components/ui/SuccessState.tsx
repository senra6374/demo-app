import React, { useEffect, useRef } from 'react';
import { Animated, Text, View } from 'react-native';
import { CheckCircle2 } from 'lucide-react-native';
import { colors } from '@/theme/tokens';

interface SuccessStateProps {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}

export function SuccessState({ title, subtitle, children }: SuccessStateProps) {
  const scale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: 1,
      friction: 6,
      tension: 65,
      useNativeDriver: true,
    }).start();
  }, [scale]);

  return (
    <View className="w-full items-center">
      <Animated.View
        style={{ transform: [{ scale }] }}
        className="h-16 w-16 items-center justify-center rounded-full border border-[#A7F3D0] bg-[#ECFDF5]"
      >
        <CheckCircle2 size={34} color={colors.success} />
      </Animated.View>
      <Text className="mt-4 text-center text-[22px] font-bold tracking-tight text-[#0F172A]">
        {title}
      </Text>
      {subtitle ? (
        <Text className="mt-2 text-center text-[14px] leading-5 text-[#475569]">{subtitle}</Text>
      ) : null}
      {children ? <View className="mt-5 w-full">{children}</View> : null}
    </View>
  );
}
