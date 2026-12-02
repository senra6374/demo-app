import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Building2, ChevronDown, ChevronUp, Clock, Mail, MapPin, Phone } from 'lucide-react-native';
import { DEMO_CENTRE_INFO } from '@/data/mock/centreInfo';
import { copy } from '@/content/copy';
import { colors } from '@/theme/tokens';
import { Card } from '@/components/ui/Card';
import { ScreenHeader } from '@/components/ui/ScreenHeader';

const FAQS = [
  {
    q: 'Where is my sample tested?',
    a: 'All samples are tested inside ClarityLab’s own pathology laboratory, so your sample stays with our team from collection to report verification.',
  },
  {
    q: 'When can I download my lab report?',
    a: 'Your report becomes available as soon as our pathologist completes verification. You can follow each step from your booking page.',
  },
  {
    q: 'How do I know if I need to fast before a test?',
    a: 'Fasting rules vary by test. Open any test details page to check verified fasting hours and preparation instructions before your visit.',
  },
  {
    q: 'Are payments in this app real?',
    a: 'No. This build runs in demo mode for previews, so no real payment is charged.',
  },
];

export default function SupportScreen() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <SafeAreaView className="flex-1 bg-[#F6F8FB]">
      <ScreenHeader title={copy.profile.supportTitle} subtitle={DEMO_CENTRE_INFO.shortName} />

      <ScrollView className="flex-1" contentContainerClassName="p-4 pb-10 gap-4">
        <Card>
          <View className="flex-row items-center gap-2.5 border-b border-[#F1F5F9] pb-3">
            <View className="h-9 w-9 items-center justify-center rounded-xl bg-[#EFF6FF]">
              <Building2 size={18} color={colors.primary} />
            </View>
            <Text className="flex-1 text-[16px] font-bold text-[#0F172A]">
              {DEMO_CENTRE_INFO.name}
            </Text>
          </View>
          <View className="mt-3.5 gap-3">
            <View className="flex-row items-start gap-2.5">
              <MapPin size={16} color={colors.inkMuted} style={{ marginTop: 2 }} />
              <Text className="flex-1 text-[13px] leading-5 text-[#334155]">
                {DEMO_CENTRE_INFO.address}, {DEMO_CENTRE_INFO.city}
              </Text>
            </View>
            <View className="flex-row items-center gap-2.5">
              <Phone size={16} color={colors.inkMuted} />
              <Text className="flex-1 text-[13px] font-semibold text-[#0F4C81]">
                Reception: {DEMO_CENTRE_INFO.phone} • Helpline: {DEMO_CENTRE_INFO.helpline}
              </Text>
            </View>
            <View className="flex-row items-center gap-2.5">
              <Mail size={16} color={colors.inkMuted} />
              <Text className="text-[13px] text-[#334155]">{DEMO_CENTRE_INFO.email}</Text>
            </View>
            <View className="flex-row items-start gap-2.5">
              <Clock size={16} color={colors.inkMuted} style={{ marginTop: 2 }} />
              <View className="flex-1 gap-0.5">
                <Text className="text-[13px] font-medium text-[#334155]">
                  {DEMO_CENTRE_INFO.workingHours}
                </Text>
                <Text className="text-[12px] text-[#64748B]">{DEMO_CENTRE_INFO.sundayHours}</Text>
                <Text className="text-[12px] font-medium text-[#0D9488]">
                  {DEMO_CENTRE_INFO.homeCollectionHours}
                </Text>
              </View>
            </View>
          </View>
        </Card>

        <View>
          <Text className="mb-3 px-1 text-[17px] font-bold text-[#0F172A]">
            Common Questions
          </Text>
          <View className="gap-2.5">
            {FAQS.map((item, idx) => {
              const expanded = openIdx === idx;
              return (
                <Card key={item.q}>
                  <Pressable
                    onPress={() => setOpenIdx(expanded ? null : idx)}
                    accessibilityRole="button"
                    accessibilityState={{ expanded }}
                    accessibilityLabel={item.q}
                    className="min-h-[36px] flex-row items-center justify-between gap-2"
                  >
                    <Text className="flex-1 text-[14px] font-bold leading-5 text-[#0F172A]">
                      {item.q}
                    </Text>
                    {expanded ? (
                      <ChevronUp size={18} color={colors.inkMuted} />
                    ) : (
                      <ChevronDown size={18} color={colors.inkMuted} />
                    )}
                  </Pressable>
                  {expanded ? (
                    <Text className="mt-2.5 border-t border-[#F1F5F9] pt-2.5 text-[13px] leading-5 text-[#475569]">
                      {item.a}
                    </Text>
                  ) : null}
                </Card>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
