import React from 'react';
import { Text, View } from 'react-native';
import { Bell, CalendarCheck, FileCheck2, FlaskConical } from 'lucide-react-native';
import { AppNotification } from '@/models/notification';
import { colors } from '@/theme/tokens';
import { formatDateTimeDisplay } from '@/utils/formatters';
import { Card } from '@/components/ui/Card';

interface NotificationItemProps {
  item: AppNotification;
  onPress: () => void;
}

export function NotificationItem({ item, onPress }: NotificationItemProps) {
  const isReport = item.category === 'REPORT';
  const isAppointment = item.category === 'APPOINTMENT';
  const isCentre = item.category === 'CENTRE';

  const iconBg = isReport
    ? 'bg-[#ECFDF5]'
    : isAppointment
    ? 'bg-[#EFF6FF]'
    : isCentre
    ? 'bg-[#F0FDFA]'
    : 'bg-[#EFF6FF]';

  return (
    <Card
      onPress={onPress}
      accessibilityLabel={`${item.title}. ${item.body}`}
      className={`mb-3 ${!item.read ? 'border-[#BFDBFE] bg-[#F8FBFF]' : 'bg-white'}`}
    >
      <View className="flex-row items-start gap-3">
        <View className={`h-11 w-11 items-center justify-center rounded-2xl ${iconBg}`}>
          {isReport ? (
            <FileCheck2 size={20} color={colors.success} />
          ) : isAppointment ? (
            <CalendarCheck size={20} color={colors.primary} />
          ) : isCentre ? (
            <Bell size={20} color={colors.teal} />
          ) : (
            <FlaskConical size={20} color={colors.primary} />
          )}
        </View>

        <View className="flex-1">
          <View className="flex-row items-center justify-between gap-2">
            <Text className="flex-1 text-[14px] font-bold text-[#0F172A]">{item.title}</Text>
            {!item.read ? <View className="h-2.5 w-2.5 rounded-full bg-[#1565C0]" /> : null}
          </View>
          <Text className="mt-1 text-[13px] leading-5 text-[#475569]">{item.body}</Text>
          <Text className="mt-2 text-[11px] font-medium text-[#94A3B8]">
            {formatDateTimeDisplay(item.createdAt)}
          </Text>
        </View>
      </View>
    </Card>
  );
}
