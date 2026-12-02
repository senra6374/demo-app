import React from 'react';
import { Text, View } from 'react-native';

export type BadgeTone = 'neutral' | 'blue' | 'teal' | 'success' | 'warning' | 'danger' | 'info';

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  icon?: React.ReactNode;
  className?: string;
}

const TONE_STYLES: Record<BadgeTone, { bg: string; text: string; border: string }> = {
  neutral: { bg: 'bg-[#F1F5F9]', text: 'text-[#475569]', border: 'border-[#E2E8F0]' },
  blue: { bg: 'bg-[#EFF6FF]', text: 'text-[#0F4C81]', border: 'border-[#BFDBFE]' },
  teal: { bg: 'bg-[#F0FDFA]', text: 'text-[#0D9488]', border: 'border-[#99F6E4]' },
  success: { bg: 'bg-[#ECFDF5]', text: 'text-[#059669]', border: 'border-[#A7F3D0]' },
  warning: { bg: 'bg-[#FFFBEB]', text: 'text-[#B45309]', border: 'border-[#FDE68A]' },
  danger: { bg: 'bg-[#FEF2F2]', text: 'text-[#DC2626]', border: 'border-[#FECACA]' },
  info: { bg: 'bg-[#F0F9FF]', text: 'text-[#0369A1]', border: 'border-[#BAE6FD]' },
};

export function Badge({ label, tone = 'neutral', icon, className = '' }: BadgeProps) {
  const t = TONE_STYLES[tone];
  return (
    <View
      className={`flex-row items-center self-start rounded-full border px-2.5 py-0.5 ${t.bg} ${t.border} ${className}`}
    >
      {icon ? <View className="mr-1">{icon}</View> : null}
      <Text className={`text-[11px] font-semibold ${t.text}`}>{label}</Text>
    </View>
  );
}
