import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Calendar, Mail, MapPin, User } from 'lucide-react-native';
import { copy } from '@/content/copy';
import { getErrorMessage } from '@/models/errors';
import { Gender } from '@/models/patient';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { repositories } from '@/repositories';
import { RegisterPatientFormValues, registerPatientSchema } from '@/schemas/authSchemas';
import { colors } from '@/theme/tokens';
import { formatPhoneDisplay } from '@/utils/formatters';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';

const GENDER_OPTIONS: ReadonlyArray<{ key: Gender; label: string }> = [
  { key: 'MALE', label: 'Male' },
  { key: 'FEMALE', label: 'Female' },
  { key: 'OTHER', label: 'Other' },
];

export default function RegisterScreen() {
  const router = useRouter();
  const { pendingPhone, completeSignIn } = useAuth();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const phone = pendingPhone ?? '9899001122';

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterPatientFormValues>({
    resolver: zodResolver(registerPatientSchema),
    defaultValues: {
      fullName: '',
      email: '',
      dateOfBirth: '1992-05-15',
      gender: 'MALE',
      address: '',
      city: 'Bengaluru',
    },
  });

  const onSubmit = async (values: RegisterPatientFormValues) => {
    setSubmitting(true);
    try {
      const res = await repositories.auth.registerPatient({
        phone,
        fullName: values.fullName,
        email: values.email || undefined,
        dateOfBirth: values.dateOfBirth,
        gender: values.gender,
        address: values.address || undefined,
        city: values.city || undefined,
      });
      await completeSignIn(res.session, res.patient);
      showToast(copy.auth.registerSuccessToast, 'success');
      router.replace('/(tabs)/home');
    } catch (error) {
      showToast(getErrorMessage(error), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F6F8FB]">
      <ScreenHeader title={copy.auth.registerHeaderTitle} subtitle={formatPhoneDisplay(phone)} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          contentContainerClassName="p-4 pb-10 gap-4"
          keyboardShouldPersistTaps="handled"
        >
          <Text className="px-1 text-[14px] leading-5 text-[#475569]">
            {copy.auth.registerIntro}
          </Text>

          <Card>
            <Text className="mb-4 text-[15px] font-bold text-[#0F172A]">
              {copy.auth.registerPersonalHeading}
            </Text>
            <View className="gap-4">
              <Controller
                control={control}
                name="fullName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Full Name *"
                    placeholder="Enter your full name"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.fullName?.message}
                    leftIcon={<User size={18} color={colors.inkMuted} />}
                  />
                )}
              />

              <Controller
                control={control}
                name="dateOfBirth"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Date of Birth *"
                    placeholder="YYYY-MM-DD (e.g. 1992-05-15)"
                    helperText="Required for age-specific reference ranges on lab reports."
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.dateOfBirth?.message}
                    leftIcon={<Calendar size={18} color={colors.inkMuted} />}
                  />
                )}
              />

              <View>
                <Text className="mb-1.5 text-[13px] font-semibold text-[#334155]">Gender *</Text>
                <Controller
                  control={control}
                  name="gender"
                  render={({ field: { onChange, value } }) => (
                    <SegmentedTabs items={GENDER_OPTIONS} value={value} onChange={onChange} />
                  )}
                />
              </View>

              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Email Address (Optional)"
                    placeholder="Enter your email address"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.email?.message}
                    leftIcon={<Mail size={18} color={colors.inkMuted} />}
                  />
                )}
              />
            </View>
          </Card>

          <Card>
            <Text className="mb-1 text-[15px] font-bold text-[#0F172A]">
              {copy.auth.registerAddressHeading}
            </Text>
            <Text className="mb-4 text-[12px] text-[#64748B]">
              {copy.auth.registerAddressHelper}
            </Text>
            <View className="gap-4">
              <Controller
                control={control}
                name="address"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Street Address"
                    placeholder="Flat or house no., street, and area"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.address?.message}
                    leftIcon={<MapPin size={18} color={colors.inkMuted} />}
                  />
                )}
              />

              <Controller
                control={control}
                name="city"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="City"
                    placeholder="Enter your city"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.city?.message}
                  />
                )}
              />
            </View>
          </Card>

          <View className="mt-2">
            <Button
              title={copy.auth.registerSubmit}
              size="lg"
              fullWidth
              loading={submitting}
              onPress={handleSubmit(onSubmit)}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
