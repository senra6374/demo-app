import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, RefreshCw } from 'lucide-react-native';
import { appConfig } from '@/config/appConfig';
import { copy } from '@/content/copy';
import { getErrorMessage } from '@/models/errors';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { repositories } from '@/repositories';
import { OtpFormValues, otpSchema } from '@/schemas/authSchemas';
import { colors } from '@/theme/tokens';
import { formatPhoneDisplay } from '@/utils/formatters';
import { Button } from '@/components/ui/Button';
import { OtpInput } from '@/components/ui/OtpInput';
import { ScreenHeader } from '@/components/ui/ScreenHeader';

export default function OtpScreen() {
  const router = useRouter();
  const { pendingPhone, completeSignIn } = useAuth();
  const { showToast } = useToast();
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(30);

  const phone = pendingPhone ?? '9876543210';

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: '' },
  });

  const onSubmit = async (values: OtpFormValues) => {
    setVerifying(true);
    try {
      const result = await repositories.auth.verifyOtp(phone, values.otp);
      if (result.status === 'AUTHENTICATED' && result.session) {
        await completeSignIn(result.session);
        showToast(copy.auth.loginSuccessToast, 'success');
        router.replace('/(tabs)/home');
      } else {
        showToast('Mobile number verified. Complete your profile to continue.', 'info');
        router.replace('/(auth)/register');
      }
    } catch (error) {
      showToast(getErrorMessage(error, copy.errors.otpMismatch), 'error');
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending) return;
    setResending(true);
    try {
      await repositories.auth.requestOtp(phone);
      setCooldown(30);
      showToast(`${copy.auth.otpSentToast} (${appConfig.DEMO_OTP_CODE})`, 'info');
    } catch (error) {
      showToast(getErrorMessage(error), 'error');
    } finally {
      setResending(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScreenHeader title={copy.auth.otpHeaderTitle} subtitle={copy.auth.otpHeaderSubtitle} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView contentContainerClassName="px-6 py-8" keyboardShouldPersistTaps="handled">
          <View className="h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF]">
            <KeyRound size={22} color={colors.primary} />
          </View>

          <Text className="mt-5 text-[24px] font-bold tracking-tight text-[#0F172A]">
            {copy.auth.otpHeading}
          </Text>
          <View className="mt-2 flex-row flex-wrap items-center gap-1.5">
            <Text className="text-[14px] text-[#475569]">{copy.auth.otpSentPrefix}</Text>
            <Text className="text-[14px] font-bold text-[#0F172A]">
              {formatPhoneDisplay(phone)}
            </Text>
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="Change mobile number"
              hitSlop={8}
            >
              <Text className="text-[13px] font-semibold text-[#1565C0]">
                • {copy.auth.otpChangeNumber}
              </Text>
            </Pressable>
          </View>

          <View className="mt-8">
            <Controller
              control={control}
              name="otp"
              render={({ field: { onChange, value } }) => (
                <OtpInput
                  value={value}
                  onChangeText={onChange}
                  error={errors.otp?.message}
                />
              )}
            />

            <View className="mt-4 flex-row items-center justify-between">
              <Pressable
                onPress={handleResend}
                disabled={cooldown > 0 || resending}
                accessibilityRole="button"
                accessibilityLabel={copy.auth.otpResendReady}
                className="flex-row items-center gap-1.5 py-2"
              >
                <RefreshCw
                  size={14}
                  color={cooldown > 0 ? colors.inkSubtle : colors.primaryInteractive}
                />
                <Text
                  className={`text-[13px] font-semibold ${
                    cooldown > 0 ? 'text-[#94A3B8]' : 'text-[#1565C0]'
                  }`}
                >
                  {cooldown > 0 ? `Resend in ${cooldown}s` : copy.auth.otpResendReady}
                </Text>
              </Pressable>

              {appConfig.DEMO_FEATURES_ENABLED ? (
                <Pressable
                  onPress={() =>
                    setValue('otp', appConfig.DEMO_OTP_CODE, { shouldValidate: true })
                  }
                  accessibilityRole="button"
                  accessibilityLabel={copy.auth.otpAutoFill}
                  className="rounded-xl border border-[#99F6E4] bg-[#F0FDFA] px-3 py-1.5"
                >
                  <Text className="text-[12px] font-semibold text-[#0F766E]">
                    {copy.auth.otpAutoFill} ({appConfig.DEMO_OTP_CODE})
                  </Text>
                </Pressable>
              ) : null}
            </View>

            <View className="mt-8">
              <Button
                title={copy.actions.verifyNumber}
                size="lg"
                fullWidth
                loading={verifying}
                onPress={handleSubmit(onSubmit)}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
