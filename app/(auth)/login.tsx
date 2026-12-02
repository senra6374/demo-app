import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { ChevronRight, FlaskConical } from 'lucide-react-native';
import { appConfig } from '@/config/appConfig';
import { copy } from '@/content/copy';
import { getErrorMessage } from '@/models/errors';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { repositories } from '@/repositories';
import { LoginPhoneFormValues, loginPhoneSchema } from '@/schemas/authSchemas';
import { colors } from '@/theme/tokens';
import { formatPhoneDisplay } from '@/utils/formatters';
import { BottomSheetModal } from '@/components/ui/BottomSheetModal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function LoginScreen() {
  const router = useRouter();
  const { setPendingPhone, loginAsDemoPatient } = useAuth();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [demoPickerOpen, setDemoPickerOpen] = useState(false);

  const { data: demoPatients = [] } = useQuery({
    queryKey: ['demo-patients-list'],
    queryFn: () => repositories.patient.listDemoPatients(),
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginPhoneFormValues>({
    resolver: zodResolver(loginPhoneSchema),
    defaultValues: { phone: '' },
  });

  const onSubmit = async (values: LoginPhoneFormValues) => {
    setSubmitting(true);
    try {
      const res = await repositories.auth.requestOtp(values.phone);
      setPendingPhone(res.phone);
      showToast(`${copy.auth.otpSentToast} (${appConfig.DEMO_OTP_CODE})`, 'info');
      router.push('/(auth)/otp');
    } catch (error) {
      showToast(getErrorMessage(error), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemoLogin = async (patientId: string) => {
    setDemoPickerOpen(false);
    setSubmitting(true);
    try {
      await loginAsDemoPatient(patientId);
      showToast(copy.auth.loginSuccessToast, 'success');
      router.replace('/(tabs)/home');
    } catch (error) {
      showToast(getErrorMessage(error), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          contentContainerClassName="flex-grow justify-between px-6 py-8"
          keyboardShouldPersistTaps="handled"
        >
          <View className="pt-4">
            <View className="flex-row items-center gap-2.5">
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-[#0F4C81]">
                <FlaskConical size={20} color="#FFFFFF" />
              </View>
              <Text className="text-[17px] font-bold text-[#0F172A]">
                {appConfig.BRANDING.brandPrefix}
                <Text className="text-[#0D9488]">{appConfig.BRANDING.brandSuffix}</Text>
              </Text>
            </View>

            <Text className="mt-10 text-[28px] font-bold tracking-tight text-[#0F172A]">
              {copy.auth.loginTitle}
            </Text>
            <Text className="mt-2 text-[15px] leading-6 text-[#64748B]">
              {copy.auth.loginSubtitle}
            </Text>

            <View className="mt-8 gap-5">
              <Controller
                control={control}
                name="phone"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label={copy.auth.phoneLabel}
                    placeholder={copy.auth.phonePlaceholder}
                    keyboardType="phone-pad"
                    maxLength={10}
                    value={value}
                    onBlur={onBlur}
                    onChangeText={(txt) => onChange(txt.replace(/\D/g, '').slice(0, 10))}
                    error={errors.phone?.message}
                    leftIcon={
                      <View className="border-r border-[#E2E8F0] pr-2.5">
                        <Text className="text-[14px] font-bold text-[#0F172A]">+91</Text>
                      </View>
                    }
                  />
                )}
              />

              <Button
                title={copy.actions.continue}
                size="lg"
                fullWidth
                loading={submitting}
                onPress={handleSubmit(onSubmit)}
              />
            </View>
          </View>

          {appConfig.DEMO_FEATURES_ENABLED ? (
            <View className="items-center pt-6">
              <Pressable
                onPress={() => setDemoPickerOpen(true)}
                accessibilityRole="button"
                accessibilityLabel={copy.auth.demoPickerLink}
                className="min-h-[44px] justify-center px-4 py-2"
              >
                <Text className="text-[14px] font-semibold text-[#1565C0]">
                  {copy.auth.demoPickerLink}
                </Text>
              </Pressable>
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      <BottomSheetModal
        visible={demoPickerOpen}
        onClose={() => setDemoPickerOpen(false)}
        title={copy.auth.demoPickerTitle}
        subtitle={copy.auth.demoPickerSubtitle}
      >
        <ScrollView className="max-h-96" showsVerticalScrollIndicator={false}>
          {demoPatients.slice(0, 8).map((p, idx) => (
            <Pressable
              key={p.id}
              onPress={() => handleQuickDemoLogin(p.id)}
              accessibilityRole="button"
              accessibilityLabel={`Sign in as ${p.fullName}`}
              style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
              className="mb-2.5 flex-row items-center justify-between rounded-2xl border border-[#E2E8F0] bg-white p-3.5"
            >
              <View className="flex-1 pr-2">
                <View className="flex-row items-center gap-2">
                  <Text className="text-[14px] font-bold text-[#0F172A]">{p.fullName}</Text>
                  {idx === 0 ? (
                    <View className="rounded-full bg-[#CCFBF1] px-2 py-0.5">
                      <Text className="text-[10px] font-bold text-[#0F766E]">RECOMMENDED</Text>
                    </View>
                  ) : null}
                </View>
                <Text className="mt-0.5 text-[12px] text-[#64748B]">
                  {formatPhoneDisplay(p.phone)} • {p.mrn}
                </Text>
              </View>
              <ChevronRight size={18} color={colors.primaryInteractive} />
            </Pressable>
          ))}
        </ScrollView>
      </BottomSheetModal>
    </SafeAreaView>
  );
}
