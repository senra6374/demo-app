import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { FileCheck2, ShieldCheck } from 'lucide-react-native';
import { DEMO_CENTRE_INFO } from '@/data/mock/centreInfo';
import { colors } from '@/theme/tokens';
import { Card } from '@/components/ui/Card';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';

type LegalTab = 'privacy' | 'terms';

const TABS: ReadonlyArray<{ key: LegalTab; label: string }> = [
  { key: 'privacy', label: 'Privacy Policy' },
  { key: 'terms', label: 'Terms & Conditions' },
];

export default function LegalScreen() {
  const params = useLocalSearchParams<{ tab?: string }>();
  const initialTab: LegalTab = params.tab === 'terms' ? 'terms' : 'privacy';
  const [tab, setTab] = useState<LegalTab>(initialTab);

  const sections = useMemo(() => {
    if (tab === 'privacy') {
      return [
        {
          title: 'Information We Collect',
          body: 'ClarityLab collects your name, mobile number, date of birth, gender, and optional email or address solely to schedule diagnostic bookings and prepare accurate lab reports.',
        },
        {
          title: 'How Your Reports Are Protected',
          body: 'Diagnostic results remain locked while samples are processed and are released only after pathologist verification. Reference ranges are provided for patient understanding and never replace medical advice.',
        },
        {
          title: 'Local Demo Storage',
          body: 'In this demonstration build, patient profiles, bookings, and reports are stored locally on your device using AsyncStorage and are not transmitted to external third parties.',
        },
      ];
    }

    return [
      {
        title: 'Diagnostic Bookings & Sample Collection',
        body: 'Appointments can be scheduled for centre visits or home sample collection across available time slots. Cancellations are permitted prior to physical sample collection.',
      },
      {
        title: 'Medical Disclaimer',
        body: 'ClarityLab provides verified laboratory measurements and reference ranges. Automated diagnoses are not provided; always consult a qualified physician to interpret your report.',
      },
      {
        title: 'Payments & Demo Mode',
        body: 'Payments shown in this demonstration build (UPI, Card, and Cash at Centre) are simulated for preview purposes. No real financial transaction is processed.',
      },
    ];
  }, [tab]);

  return (
    <SafeAreaView className="flex-1 bg-[#F6F8FB]">
      <ScreenHeader title="Legal & Policies" subtitle={DEMO_CENTRE_INFO.shortName} />

      <View className="border-b border-[#E2E8F0] bg-white px-4 py-3">
        <SegmentedTabs items={TABS} value={tab} onChange={setTab} />
      </View>

      <ScrollView className="flex-1" contentContainerClassName="p-4 pb-10 gap-4">
        <Card>
          <View className="flex-row items-center gap-3">
            <View className="h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF]">
              {tab === 'privacy' ? (
                <ShieldCheck size={20} color={colors.primary} />
              ) : (
                <FileCheck2 size={20} color={colors.teal} />
              )}
            </View>
            <View className="flex-1">
              <Text className="text-[16px] font-bold text-[#0F172A]">
                {tab === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions'}
              </Text>
              <Text className="mt-1 text-[12px] text-[#64748B]">
                {DEMO_CENTRE_INFO.name}
              </Text>
            </View>
          </View>
        </Card>

        {sections.map((sec) => (
          <Card key={sec.title}>
            <Text className="text-[15px] font-bold text-[#0F172A]">{sec.title}</Text>
            <Text className="mt-2 text-[13px] leading-5 text-[#475569]">{sec.body}</Text>
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
