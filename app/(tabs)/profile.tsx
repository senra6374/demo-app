import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Bell,
  CalendarCheck,
  ChevronRight,
  Edit3,
  FileText,
  HelpCircle,
  LogOut,
  MessageCircleQuestion,
  Phone,
  RotateCcw,
  Shield,
  FileCheck2,
} from 'lucide-react-native';
import { appConfig } from '@/config/appConfig';
import { copy } from '@/content/copy';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { colors } from '@/theme/tokens';
import {
  formatDateDisplay,
  formatGenderLabel,
  formatPhoneDisplay,
} from '@/utils/formatters';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

interface MenuRowItem {
  icon: typeof CalendarCheck;
  title: string;
  subtitle?: string;
  onPress: () => void;
}

function ProfileMenuSection({ title, items }: { title: string; items: MenuRowItem[] }) {
  return (
    <View className="gap-2">
      <Text className="px-1 text-[12px] font-bold uppercase tracking-wide text-[#64748B]">
        {title}
      </Text>
      <Card className="overflow-hidden p-0">
        {items.map((item, idx) => {
          const Icon = item.icon;
          return (
            <Pressable
              key={item.title}
              onPress={item.onPress}
              accessibilityRole="button"
              accessibilityLabel={item.title}
              style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
              className={`min-h-[56px] flex-row items-center justify-between px-4 py-3 ${
                idx < items.length - 1 ? 'border-b border-[#F1F5F9]' : ''
              }`}
            >
              <View className="flex-1 flex-row items-center gap-3 pr-2">
                <View className="h-9 w-9 items-center justify-center rounded-xl bg-[#EFF6FF]">
                  <Icon size={18} color={colors.primary} />
                </View>
                <View className="flex-1">
                  <Text className="text-[14px] font-semibold text-[#0F172A]">{item.title}</Text>
                  {item.subtitle ? (
                    <Text className="mt-1 text-[12px] text-[#64748B]">{item.subtitle}</Text>
                  ) : null}
                </View>
              </View>
              <ChevronRight size={18} color={colors.inkSubtle} />
            </Pressable>
          );
        })}
      </Card>
    </View>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const { patient, logout, resetDemoState } = useAuth();
  const { showToast } = useToast();
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const initials = (patient?.fullName ?? 'P')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    setLogoutModalOpen(false);
    await logout();
    router.replace('/(auth)/login');
  };

  const handleResetDemo = async () => {
    setResetting(true);
    try {
      await resetDemoState();
      showToast('Sample data restored.', 'success');
    } finally {
      setResetting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F6F8FB]" edges={['top']}>
      <ScrollView className="flex-1" contentContainerClassName="pb-10">
        {/* 1. Profile Header */}
        <View className="border-b border-[#E2E8F0] bg-white px-4 pb-5 pt-4">
          <View className="flex-row items-center justify-between">
            <Text className="text-[22px] font-bold leading-7 text-[#0F172A]">
              {copy.profile.title}
            </Text>
            <Pressable
              onPress={() => router.push('/profile/edit')}
              accessibilityRole="button"
              accessibilityLabel="Edit profile"
              className="min-h-[40px] flex-row items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-3 py-2"
            >
              <Edit3 size={14} color={colors.primary} />
              <Text className="text-[13px] font-semibold text-[#0F4C81]">Edit Profile</Text>
            </Pressable>
          </View>

          <View className="mt-4 flex-row items-center gap-4">
            <View className="h-16 w-16 items-center justify-center rounded-2xl bg-[#0F4C81]">
              <Text className="text-[20px] font-bold text-white">{initials}</Text>
            </View>
            <View className="flex-1">
              <Text className="text-[18px] font-bold text-[#0F172A]">
                {patient?.fullName ?? 'Patient'}
              </Text>
              <Text className="mt-1 text-[13px] font-medium text-[#475569]">
                {patient ? formatPhoneDisplay(patient.phone) : '—'}
              </Text>
              {patient?.mrn ? (
                <Text className="mt-1 text-[12px] text-[#64748B]">Patient ID: {patient.mrn}</Text>
              ) : null}
            </View>
          </View>
        </View>

        <View className="gap-6 p-4">
          {/* 2. Personal Information */}
          <View className="gap-2">
            <Text className="px-1 text-[12px] font-bold uppercase tracking-wide text-[#64748B]">
              Personal Information
            </Text>
            <Card>
              <View className="gap-3">
                <View className="flex-row justify-between gap-4">
                  <Text className="text-[13px] text-[#64748B]">Full Name</Text>
                  <Text className="text-right text-[13px] font-semibold text-[#0F172A]">
                    {patient?.fullName ?? '—'}
                  </Text>
                </View>
                <View className="flex-row justify-between gap-4">
                  <Text className="text-[13px] text-[#64748B]">Date of Birth</Text>
                  <Text className="text-[13px] font-semibold text-[#0F172A]">
                    {patient?.dateOfBirth ? formatDateDisplay(patient.dateOfBirth) : '—'}
                  </Text>
                </View>
                <View className="flex-row justify-between gap-4">
                  <Text className="text-[13px] text-[#64748B]">Gender</Text>
                  <Text className="text-[13px] font-semibold text-[#0F172A]">
                    {formatGenderLabel(patient?.gender)}
                    {patient?.bloodGroup ? ` • ${patient.bloodGroup}` : ''}
                  </Text>
                </View>
                <View className="flex-row justify-between gap-4">
                  <Text className="text-[13px] text-[#64748B]">Mobile</Text>
                  <Text className="text-[13px] font-semibold text-[#0F172A]">
                    {patient ? formatPhoneDisplay(patient.phone) : '—'}
                  </Text>
                </View>
                <View className="flex-row justify-between gap-4">
                  <Text className="text-[13px] text-[#64748B]">Email</Text>
                  <Text className="text-right text-[13px] font-medium text-[#334155]">
                    {patient?.email || 'Not added'}
                  </Text>
                </View>
                <View className="flex-row justify-between gap-4">
                  <Text className="text-[13px] text-[#64748B]">Address</Text>
                  <Text className="flex-1 text-right text-[13px] font-medium text-[#334155]">
                    {patient?.address
                      ? `${patient.address}${patient.city ? `, ${patient.city}` : ''}`
                      : 'Not added'}
                  </Text>
                </View>
              </View>
            </Card>
          </View>

          {/* 3. Account Management */}
          <ProfileMenuSection
            title="Account Management"
            items={[
              {
                icon: Edit3,
                title: 'Edit Profile',
                subtitle: 'Update your name, contact, and address details',
                onPress: () => router.push('/profile/edit'),
              },
              {
                icon: CalendarCheck,
                title: 'My Bookings',
                subtitle: 'Upcoming, completed, and cancelled appointments',
                onPress: () => router.push('/(tabs)/appointments'),
              },
              {
                icon: FileText,
                title: 'My Reports',
                subtitle: 'Verified test results and PDF downloads',
                onPress: () => router.push('/(tabs)/reports'),
              },
            ]}
          />

          {/* 4. Preferences */}
          <ProfileMenuSection
            title="Preferences"
            items={[
              {
                icon: Bell,
                title: 'Notifications',
                subtitle: 'Booking reminders, sample updates, and report alerts',
                onPress: () => router.push('/profile/preferences'),
              },
            ]}
          />

          {/* 5. Support */}
          <ProfileMenuSection
            title="Support"
            items={[
              {
                icon: HelpCircle,
                title: 'Help Centre',
                subtitle: 'Lab location, timings, and sample collection hours',
                onPress: () => router.push('/profile/support'),
              },
              {
                icon: Phone,
                title: 'Contact Support',
                subtitle: 'Phone helpline and reception desk',
                onPress: () => router.push('/profile/support'),
              },
              {
                icon: MessageCircleQuestion,
                title: 'FAQ',
                subtitle: 'Common questions about testing and reports',
                onPress: () => router.push('/profile/support'),
              },
            ]}
          />

          {/* 6. Legal */}
          <ProfileMenuSection
            title="Legal"
            items={[
              {
                icon: Shield,
                title: 'Privacy Policy',
                onPress: () =>
                  router.push({ pathname: '/profile/legal', params: { tab: 'privacy' } }),
              },
              {
                icon: FileCheck2,
                title: 'Terms and Conditions',
                onPress: () =>
                  router.push({ pathname: '/profile/legal', params: { tab: 'terms' } }),
              },
            ]}
          />

          {/* Demo Reset (when demo mode enabled) */}
          {appConfig.DEMO_FEATURES_ENABLED ? (
            <Button
              title="Reset Sample Demo Data"
              variant="outline"
              size="md"
              fullWidth
              loading={resetting}
              leftIcon={<RotateCcw size={16} color={colors.primary} />}
              onPress={handleResetDemo}
            />
          ) : null}

          {/* 7. Logout — clearly separated */}
          <View className="border-t border-[#E2E8F0] pt-4">
            <Button
              title={copy.profile.logoutConfirm}
              variant="danger"
              size="md"
              fullWidth
              leftIcon={<LogOut size={16} color={colors.danger} />}
              onPress={() => setLogoutModalOpen(true)}
            />
          </View>
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        title={copy.profile.logoutTitle}
        description={copy.profile.logoutDesc}
        icon={<LogOut size={24} color={colors.danger} />}
        confirmLabel={copy.profile.logoutConfirm}
        cancelLabel={copy.profile.staySignedIn}
        confirmVariant="danger"
        onConfirm={handleLogout}
      />
    </SafeAreaView>
  );
}
