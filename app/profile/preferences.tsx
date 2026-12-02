import React from 'react';
import { ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { copy } from '@/content/copy';
import { useUpdateNotificationPreferences } from '@/hooks/useProfile';
import { NotificationPreferences } from '@/models/patient';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { colors } from '@/theme/tokens';
import { Card } from '@/components/ui/Card';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { ScreenHeader } from '@/components/ui/ScreenHeader';

const ITEMS: Array<{
  key: keyof NotificationPreferences;
  title: string;
  description: string;
}> = [
  {
    key: 'appointmentUpdates',
    title: 'Booking reminders',
    description: 'Appointment confirmations, slot reminders, and technician arrival updates.',
  },
  {
    key: 'sampleTracking',
    title: 'Sample & lab progress',
    description: 'Updates when your sample reaches our lab and begins testing.',
  },
  {
    key: 'reportReady',
    title: 'Verified report alerts',
    description: 'Get notified as soon as your lab report is ready to view.',
  },
  {
    key: 'promotions',
    title: 'Health checkup reminders',
    description: 'Preventive screening reminders and seasonal bundle offers.',
  },
];

export default function NotificationPreferencesScreen() {
  const { patient } = useAuth();
  const { showToast } = useToast();
  const updatePrefs = useUpdateNotificationPreferences();

  const prefs = patient?.notificationPrefs ?? {
    appointmentUpdates: true,
    sampleTracking: true,
    reportReady: true,
    promotions: false,
  };

  const toggle = async (key: keyof NotificationPreferences, value: boolean) => {
    const next = { ...prefs, [key]: value };
    await updatePrefs.mutateAsync(next);
    showToast('Notification settings updated.', 'success');
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F6F8FB]">
      <ScreenHeader
        title={copy.profile.preferencesTitle}
        subtitle={copy.profile.preferencesSubtitle}
      />
      <ScrollView className="flex-1" contentContainerClassName="p-4 gap-4">
        <DemoBanner message="Your preferences are saved on this device. SMS and push alerts will connect when live notifications are enabled." />

        <Card className="overflow-hidden p-0">
          {ITEMS.map((item, idx) => (
            <View
              key={item.key}
              className={`flex-row items-center justify-between px-4 py-4 ${
                idx < ITEMS.length - 1 ? 'border-b border-[#F1F5F9]' : ''
              }`}
            >
              <View className="flex-1 pr-4">
                <Text className="text-[14px] font-semibold text-[#0F172A]">{item.title}</Text>
                <Text className="mt-1 text-[12px] leading-4 text-[#64748B]">
                  {item.description}
                </Text>
              </View>
              <Switch
                value={prefs[item.key]}
                onValueChange={(val) => toggle(item.key, val)}
                accessibilityLabel={item.title}
                trackColor={{ false: '#CBD5E1', true: '#99F6E4' }}
                thumbColor={prefs[item.key] ? colors.teal : '#F8FAFC'}
              />
            </View>
          ))}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
