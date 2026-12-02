import React from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Bell, CheckCheck } from 'lucide-react-native';
import { copy } from '@/content/copy';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from '@/hooks/useNotifications';
import { AppNotification } from '@/models/notification';
import { colors } from '@/theme/tokens';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { NotificationItem } from '@/components/domain/NotificationItem';

export default function NotificationsScreen() {
  const router = useRouter();
  const { data: notifications = [], isLoading } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const handleOpenNotification = async (item: AppNotification) => {
    if (!item.read) {
      await markRead.mutateAsync(item.id);
    }
    if (item.relatedReportId) {
      router.push(`/report/${item.relatedReportId}`);
    } else if (item.relatedAppointmentId) {
      router.push(`/appointment/${item.relatedAppointmentId}`);
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <SafeAreaView className="flex-1 bg-[#F6F8FB]">
      <ScreenHeader
        title={copy.notifications.title}
        subtitle={unreadCount > 0 ? `${unreadCount} unread` : 'No unread updates'}
        rightAction={
          unreadCount > 0 ? (
            <Pressable
              onPress={() => markAllRead.mutate()}
              accessibilityRole="button"
              accessibilityLabel={copy.notifications.markAllRead}
              className="min-h-[36px] flex-row items-center gap-1 rounded-xl bg-[#EFF6FF] px-3 py-1.5"
            >
              <CheckCheck size={15} color={colors.primary} />
              <Text className="text-[12px] font-semibold text-[#0F4C81]">
                {copy.notifications.markAllRead}
              </Text>
            </Pressable>
          ) : undefined
        }
      />

      {isLoading ? (
        <View className="p-4">
          <CardSkeleton />
          <CardSkeleton />
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          contentContainerClassName="p-4 pb-8"
          ListEmptyComponent={
            <EmptyState
              icon={<Bell size={26} color={colors.primary} />}
              title={copy.notifications.emptyTitle}
              description={copy.notifications.emptyDesc}
            />
          }
          renderItem={({ item }) => (
            <NotificationItem item={item} onPress={() => handleOpenNotification(item)} />
          )}
        />
      )}
    </SafeAreaView>
  );
}
