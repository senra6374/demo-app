import React, { useMemo, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { CalendarCheck } from 'lucide-react-native';
import { copy } from '@/content/copy';
import { useAppointments } from '@/hooks/useAppointments';
import { AppointmentStatus } from '@/models/appointment';
import { colors } from '@/theme/tokens';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { AppointmentCard } from '@/components/domain/AppointmentCard';

export default function AppointmentsScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AppointmentStatus>('UPCOMING');
  const { data: appointments = [], isLoading, isError, refetch } = useAppointments();

  const counts = useMemo(() => {
    return {
      UPCOMING: appointments.filter((a) => a.status === 'UPCOMING').length,
      COMPLETED: appointments.filter((a) => a.status === 'COMPLETED').length,
      CANCELLED: appointments.filter((a) => a.status === 'CANCELLED').length,
    };
  }, [appointments]);

  const tabItems = useMemo(
    () => [
      { key: 'UPCOMING' as const, label: 'Upcoming', count: counts.UPCOMING },
      { key: 'COMPLETED' as const, label: 'Completed', count: counts.COMPLETED },
      { key: 'CANCELLED' as const, label: 'Cancelled', count: counts.CANCELLED },
    ],
    [counts]
  );

  const filtered = useMemo(
    () => appointments.filter((a) => a.status === activeTab),
    [activeTab, appointments]
  );

  return (
    <SafeAreaView className="flex-1 bg-[#F6F8FB]" edges={['top']}>
      <View className="border-b border-[#E2E8F0] bg-white px-4 pb-3 pt-4">
        <Text className="text-[22px] font-bold tracking-tight text-[#0F172A]">
          {copy.appointments.title}
        </Text>
        <Text className="mt-0.5 text-[12px] font-medium text-[#64748B]">
          {copy.appointments.subtitle}
        </Text>

        <SegmentedTabs
          items={tabItems}
          value={activeTab}
          onChange={setActiveTab}
          className="mt-3"
        />
      </View>

      {isLoading ? (
        <View className="p-4">
          <CardSkeleton />
          <CardSkeleton />
        </View>
      ) : isError ? (
        <View className="p-4">
          <ErrorState
            title="Unable to load bookings"
            message={copy.errors.bookingsLoadFailed}
            onRetry={() => refetch()}
          />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerClassName="p-4 pb-8"
          ListEmptyComponent={
            <EmptyState
              icon={<CalendarCheck size={26} color={colors.primary} />}
              title={
                activeTab === 'UPCOMING'
                  ? copy.appointments.emptyUpcomingTitle
                  : `No ${activeTab.toLowerCase()} bookings`
              }
              description={
                activeTab === 'UPCOMING'
                  ? copy.appointments.emptyUpcomingDesc
                  : copy.appointments.emptyOtherDesc
              }
              actionLabel={activeTab === 'UPCOMING' ? copy.actions.exploreTests : undefined}
              onAction={
                activeTab === 'UPCOMING' ? () => router.push('/(tabs)/tests') : undefined
              }
            />
          }
          renderItem={({ item }) => (
            <AppointmentCard
              appointment={item}
              onPress={() => router.push(`/appointment/${item.id}`)}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}
