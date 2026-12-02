import React, { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';

interface SkeletonProps {
  className?: string;
  height?: number;
}

export function Skeleton({ className = '', height = 16 }: SkeletonProps) {
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.9, duration: 650, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.45, duration: 650, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[{ height, opacity }]}
      className={`rounded-lg bg-[#E2E8F0] ${className}`}
    />
  );
}

export function CardSkeleton() {
  return (
    <View className="mb-3 rounded-2xl border border-[#E2E8F0] bg-white p-4">
      <View className="flex-row items-center justify-between">
        <Skeleton height={14} className="w-24" />
        <Skeleton height={20} className="w-16 rounded-full" />
      </View>
      <Skeleton height={18} className="mt-3 w-3/4" />
      <Skeleton height={14} className="mt-2 w-full" />
      <View className="mt-4 flex-row items-center justify-between">
        <Skeleton height={18} className="w-20" />
        <Skeleton height={34} className="w-28 rounded-xl" />
      </View>
    </View>
  );
}
