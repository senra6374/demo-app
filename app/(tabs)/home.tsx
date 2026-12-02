import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowRight,
  Bell,
  Calendar,
  ChevronRight,
  FlaskConical,
  Sparkles,
} from 'lucide-react-native';
import { pricingConfig } from '@/config/pricingConfig';
import { copy } from '@/content/copy';
import { useAppointments } from '@/hooks/useAppointments';
import { usePopularTests } from '@/hooks/useCatalogue';
import { useNotifications } from '@/hooks/useNotifications';
import { useReports } from '@/hooks/useReports';
import { useAuth } from '@/providers/AuthProvider';
import { useCart } from '@/providers/CartProvider';
import { useToast } from '@/providers/ToastProvider';
import { colors } from '@/theme/tokens';
import { formatCurrency, formatDateDisplay } from '@/utils/formatters';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SearchBar } from '@/components/ui/SearchBar';
import { CardSkeleton } from '@/components/ui/Skeleton';
import {
  AppointmentStatusBadge,
  LabStageBadge,
} from '@/components/domain/AppointmentStatusBadge';
import { FloatingCartBar } from '@/components/domain/FloatingCartBar';
import { ReportCard } from '@/components/domain/ReportCard';
import { TestCard } from '@/components/domain/TestCard';

export default function HomeScreen() {
  const router = useRouter();
  const { patient } = useAuth();
  const { isInCart, toggleTest } = useCart();
  const { showToast } = useToast();
  const [searchDraft, setSearchDraft] = useState('');

  const { data: popularTests = [], isLoading: loadingTests } = usePopularTests();
  const { data: appointments = [] } = useAppointments();
  const { data: reports = [] } = useReports();
  const { data: notifications = [] } = useNotifications();

  const firstName = patient?.fullName?.split(' ')[0] ?? 'there';
  const initials = (patient?.fullName ?? 'P')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const unreadCount = notifications.filter((n) => !n.read).length;
  const upcomingAppointment = appointments.find((a) => a.status === 'UPCOMING');
  const recentReport =
    reports.find((r) => r.status === 'PUBLISHED' && r.isVerified) ?? reports[0];

  const handleSearchSubmit = () => {
    router.push({
      pathname: '/(tabs)/tests',
      params: searchDraft.trim() ? { q: searchDraft.trim() } : undefined,
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F6F8FB]" edges={['top']}>
      <ScrollView className="flex-1" contentContainerClassName="pb-8">
        {/* 1. Header & 2. Search */}
        <View className="border-b border-[#E2E8F0] bg-white px-4 pb-5 pt-4">
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1">
              <Text className="text-[12px] font-semibold text-[#0D9488]">
                ClarityLab Diagnostics
              </Text>
              <Text className="mt-1 text-[22px] font-bold leading-7 text-[#0F172A]">
                Hello, {firstName}
              </Text>
              {patient?.mrn ? (
                <Text className="mt-1 text-[12px] font-medium text-[#64748B]">
                  Patient ID: {patient.mrn}
                </Text>
              ) : null}
            </View>

            <View className="flex-row items-center gap-2">
              <Pressable
                onPress={() => router.push('/notifications')}
                accessibilityRole="button"
                accessibilityLabel={`Notifications, ${unreadCount} unread`}
                className="relative h-11 w-11 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC]"
              >
                <Bell size={20} color={colors.ink} />
                {unreadCount > 0 ? (
                  <View className="absolute -right-1 -top-1 h-5 min-w-[20px] items-center justify-center rounded-full bg-[#DC2626] px-1">
                    <Text className="text-[10px] font-bold text-white">{unreadCount}</Text>
                  </View>
                ) : null}
              </Pressable>

              <Pressable
                onPress={() => router.push('/(tabs)/profile')}
                accessibilityRole="button"
                accessibilityLabel="Open profile"
                className="h-11 w-11 items-center justify-center rounded-full bg-[#0F4C81]"
              >
                <Text className="text-[14px] font-bold text-white">{initials}</Text>
              </Pressable>
            </View>
          </View>

          <View className="mt-4">
            <SearchBar
              value={searchDraft}
              onChangeText={setSearchDraft}
              onSubmit={handleSearchSubmit}
              showActionButton
              actionLabel="Search"
              placeholder={copy.home.searchPlaceholder}
            />
          </View>
        </View>

        <View className="gap-6 px-4 pt-5">
          {/* 3. Primary Action: Book a Test */}
          <Card className="border-[#BFDBFE] bg-[#F8FBFF]">
            <View className="flex-row items-start gap-3">
              <View className="h-12 w-12 items-center justify-center rounded-2xl bg-[#0F4C81]">
                <FlaskConical size={22} color="#FFFFFF" />
              </View>
              <View className="flex-1">
                <Text className="text-[17px] font-bold leading-6 text-[#0F172A]">
                  Book a Diagnostic Test
                </Text>
                <Text className="mt-1 text-[13px] leading-5 text-[#475569]">
                  Choose centre visit or home sample collection, with step-by-step lab tracking.
                </Text>
              </View>
            </View>

            <View className="mt-4">
              <Button
                title="Book a Test"
                variant="primary"
                size="md"
                fullWidth
                onPress={() => router.push('/(tabs)/tests')}
                rightIcon={<ArrowRight size={16} color="#FFFFFF" />}
              />
            </View>
          </Card>

          {/* 4. Upcoming Appointment */}
          {upcomingAppointment ? (
            <View>
              <View className="mb-3 flex-row items-center justify-between">
                <Text className="text-[17px] font-bold text-[#0F172A]">
                  {copy.home.upcomingTitle}
                </Text>
                <Pressable
                  onPress={() => router.push('/(tabs)/appointments')}
                  accessibilityRole="button"
                >
                  <Text className="text-[13px] font-semibold text-[#1565C0]">View all</Text>
                </Pressable>
              </View>

              <Card onPress={() => router.push(`/appointment/${upcomingAppointment.id}`)}>
                <View className="flex-row items-center justify-between gap-2">
                  <AppointmentStatusBadge status={upcomingAppointment.status} />
                  <LabStageBadge stage={upcomingAppointment.currentLabStage} />
                </View>

                <Text className="mt-3 text-[15px] font-bold leading-5 text-[#0F172A]">
                  {upcomingAppointment.testSnapshots.map((t) => t.name).join(', ')}
                </Text>

                <View className="mt-3 flex-row items-center justify-between gap-2 border-t border-[#F1F5F9] pt-3">
                  <View className="flex-1 flex-row items-center gap-2 pr-2">
                    <Calendar size={14} color={colors.inkMuted} />
                    <Text numberOfLines={1} className="flex-1 text-[12px] font-medium text-[#475569]">
                      {formatDateDisplay(upcomingAppointment.appointmentDate)} •{' '}
                      {upcomingAppointment.slotLabel}
                    </Text>
                  </View>
                  <View className="shrink-0 flex-row items-center gap-1">
                    <Text className="text-[12px] font-semibold text-[#1565C0]">View Details</Text>
                    <ChevronRight size={15} color={colors.primaryInteractive} />
                  </View>
                </View>
              </Card>
            </View>
          ) : null}

          {/* 5. Popular Tests */}
          <View>
            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-[17px] font-bold text-[#0F172A]">
                {copy.home.popularTitle}
              </Text>
              <Pressable
                onPress={() => router.push('/(tabs)/tests')}
                accessibilityRole="button"
              >
                <Text className="text-[13px] font-semibold text-[#1565C0]">
                  {copy.actions.exploreTests}
                </Text>
              </Pressable>
            </View>

            {loadingTests ? (
              <CardSkeleton />
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerClassName="gap-3 pr-2"
              >
                {popularTests.map((test) => (
                  <TestCard
                    key={test.id}
                    test={test}
                    variant="compact"
                    inCart={isInCart(test.id)}
                    onPress={() => router.push(`/test/${test.id}`)}
                    onToggleCart={async () => {
                      const nowInCart = await toggleTest(test.id);
                      showToast(
                        nowInCart
                          ? `${test.shortName} added to your selection`
                          : `${test.shortName} removed`,
                        'info'
                      );
                    }}
                  />
                ))}
              </ScrollView>
            )}
          </View>

          {/* 6. Multi-Test Bundle Savings (Data-backed Pricing Rule) */}
          <Card onPress={() => router.push('/(tabs)/tests')}>
            <View className="flex-row items-center justify-between gap-3">
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-[#F0FDFA]">
                <Sparkles size={18} color={colors.teal} />
              </View>
              <View className="flex-1">
                <Text className="text-[15px] font-bold text-[#0F172A]">
                  Multi-Test Bundle Savings
                </Text>
                <Text className="mt-1 text-[13px] leading-5 text-[#475569]">
                  Save {pricingConfig.BUNDLE_DISCOUNT_PERCENT}% automatically when you combine{' '}
                  {pricingConfig.BUNDLE_MIN_TESTS}+ tests or orders of{' '}
                  {formatCurrency(pricingConfig.BUNDLE_MIN_SUBTOTAL)}+.
                </Text>
              </View>
              <ChevronRight size={18} color={colors.inkSubtle} />
            </View>
          </Card>

          {/* 7. Recent Reports */}
          <View>
            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-[17px] font-bold text-[#0F172A]">Recent Reports</Text>
              <Pressable
                onPress={() => router.push('/(tabs)/reports')}
                accessibilityRole="button"
              >
                <Text className="text-[13px] font-semibold text-[#1565C0]">All reports</Text>
              </Pressable>
            </View>

            {recentReport ? (
              <ReportCard
                report={recentReport}
                showPatientName={false}
                className="mb-0"
                onPress={() => router.push(`/report/${recentReport.id}`)}
              />
            ) : (
              <Card onPress={() => router.push('/(tabs)/reports')}>
                <Text className="text-[15px] font-bold text-[#0F172A]">
                  {copy.home.noReportsTitle}
                </Text>
                <Text className="mt-1 text-[13px] leading-5 text-[#64748B]">
                  {copy.home.noReportsDesc}
                </Text>
              </Card>
            )}
          </View>
        </View>
      </ScrollView>
      <FloatingCartBar />
    </SafeAreaView>
  );
}
