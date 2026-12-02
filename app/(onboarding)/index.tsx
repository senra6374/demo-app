import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowRight, FileCheck2, FlaskConical, Home, Microscope } from 'lucide-react-native';
import { appConfig } from '@/config/appConfig';
import { copy } from '@/content/copy';
import { useAuth } from '@/providers/AuthProvider';
import { colors } from '@/theme/tokens';
import { Button } from '@/components/ui/Button';

const SLIDE_STYLES = [
  {
    icon: Microscope,
    accent: colors.primary,
    tint: '#EFF6FF',
    borderTint: '#BFDBFE',
  },
  {
    icon: Home,
    accent: colors.teal,
    tint: '#F0FDFA',
    borderTint: '#99F6E4',
  },
  {
    icon: FileCheck2,
    accent: colors.primaryInteractive,
    tint: '#EFF6FF',
    borderTint: '#BFDBFE',
  },
] as const;

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const { completeOnboarding } = useAuth();
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fadeAnim.setValue(0);
    slideAnim.setValue(12);
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 240, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 240, useNativeDriver: true }),
    ]).start();
  }, [step, fadeAnim, slideAnim]);

  const currentSlide = copy.onboarding.slides[step];
  const visual = SLIDE_STYLES[step];
  const IconComp = visual.icon;
  const isLast = step === copy.onboarding.slides.length - 1;

  const finish = async () => {
    await completeOnboarding();
    router.replace('/(auth)/login');
  };

  return (
    <SafeAreaView className="flex-1 justify-between bg-white px-6 py-6">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2.5">
          <View className="h-10 w-10 items-center justify-center rounded-xl bg-[#0F4C81]">
            <FlaskConical size={20} color="#FFFFFF" />
          </View>
          <Text className="text-[16px] font-bold text-[#0F172A]">{appConfig.APP_NAME}</Text>
        </View>
        {!isLast ? (
          <Pressable
            onPress={finish}
            accessibilityRole="button"
            accessibilityLabel={copy.actions.skip}
            className="min-h-[40px] justify-center px-3 py-1"
          >
            <Text className="text-[14px] font-semibold text-[#64748B]">{copy.actions.skip}</Text>
          </Pressable>
        ) : (
          <View className="h-10" />
        )}
      </View>

      <Animated.View
        style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
        className="items-center px-2"
      >
        <View
          style={{ backgroundColor: visual.tint, borderColor: visual.borderTint }}
          className="h-44 w-44 items-center justify-center rounded-full border"
        >
          <View className="h-28 w-28 items-center justify-center rounded-3xl border border-[#E2E8F0] bg-white">
            <IconComp size={48} color={visual.accent} />
          </View>
        </View>

        <View className="mt-8 rounded-full border border-[#99F6E4] bg-[#F0FDFA] px-4 py-1.5">
          <Text className="text-[12px] font-semibold text-[#0F766E]">{currentSlide.badge}</Text>
        </View>

        <Text className="mt-4 text-center text-[24px] font-bold leading-8 tracking-tight text-[#0F172A]">
          {currentSlide.title}
        </Text>
        <Text className="mt-3 max-w-[320px] text-center text-[15px] leading-6 text-[#475569]">
          {currentSlide.description}
        </Text>
      </Animated.View>

      <View>
        <View className="mb-6 flex-row items-center justify-center gap-2">
          {copy.onboarding.slides.map((s, idx) => (
            <Pressable
              key={s.id}
              onPress={() => setStep(idx)}
              accessibilityRole="button"
              accessibilityLabel={`Slide ${idx + 1} of ${copy.onboarding.slides.length}`}
              hitSlop={8}
              className={`h-2 rounded-full ${
                idx === step ? 'w-8 bg-[#0F4C81]' : 'w-2.5 bg-[#CBD5E1]'
              }`}
            />
          ))}
        </View>

        <Button
          title={isLast ? copy.actions.getStarted : copy.actions.continue}
          size="lg"
          fullWidth
          onPress={() => {
            if (isLast) {
              finish();
            } else {
              setStep((prev) => prev + 1);
            }
          }}
          rightIcon={<ArrowRight size={18} color="#FFFFFF" />}
        />

        <Text className="mt-4 text-center text-[12px] text-[#94A3B8]">
          {copy.onboarding.footerNote}
        </Text>
      </View>
    </SafeAreaView>
  );
}
