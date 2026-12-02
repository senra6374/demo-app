import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Calendar, Droplet, Mail, MapPin, User } from 'lucide-react-native';
import { copy } from '@/content/copy';
import { useUpdateProfile } from '@/hooks/useProfile';
import { getErrorMessage } from '@/models/errors';
import { Gender } from '@/models/patient';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { EditProfileFormValues, editProfileSchema } from '@/schemas/profileSchemas';
import { colors } from '@/theme/tokens';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';

const GENDERS: ReadonlyArray<{ key: Gender; label: string }> = [
  { key: 'MALE', label: 'Male' },
  { key: 'FEMALE', label: 'Female' },
  { key: 'OTHER', label: 'Other' },
];

export default function EditProfileScreen() {
  const router = useRouter();
  const { patient } = useAuth();
  const { showToast } = useToast();
  const updateProfile = useUpdateProfile();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<EditProfileFormValues>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      fullName: patient?.fullName ?? '',
      email: patient?.email ?? '',
      dateOfBirth: patient?.dateOfBirth ?? '1991-06-14',
      gender: patient?.gender ?? 'MALE',
      bloodGroup: patient?.bloodGroup ?? '',
      address: patient?.address ?? '',
      city: patient?.city ?? '',
    },
  });

  const onSubmit = async (values: EditProfileFormValues) => {
    try {
      await updateProfile.mutateAsync({
        fullName: values.fullName,
        email: values.email || undefined,
        dateOfBirth: values.dateOfBirth,
        gender: values.gender,
        bloodGroup: values.bloodGroup || undefined,
        address: values.address || undefined,
        city: values.city || undefined,
      });
      showToast('Your profile changes have been saved.', 'success');
      router.back();
    } catch (error) {
      showToast(getErrorMessage(error), 'error');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F6F8FB]">
      <ScreenHeader title="Edit Profile" subtitle={patient?.mrn} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          contentContainerClassName="p-4 pb-10 gap-4"
          keyboardShouldPersistTaps="handled"
        >
          <Card>
            <Text className="mb-4 text-[15px] font-bold text-[#0F172A]">Personal Details</Text>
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
                    leftIcon={<User size={17} color={colors.inkMuted} />}
                  />
                )}
              />

              <Controller
                control={control}
                name="dateOfBirth"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Date of Birth *"
                    placeholder="YYYY-MM-DD"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.dateOfBirth?.message}
                    leftIcon={<Calendar size={17} color={colors.inkMuted} />}
                  />
                )}
              />

              <View>
                <Text className="mb-1.5 text-[13px] font-semibold text-[#334155]">Gender *</Text>
                <Controller
                  control={control}
                  name="gender"
                  render={({ field: { value, onChange } }) => (
                    <SegmentedTabs items={GENDERS} value={value} onChange={onChange} />
                  )}
                />
              </View>

              <Controller
                control={control}
                name="bloodGroup"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Blood Group (Optional)"
                    placeholder="e.g. O+"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    leftIcon={<Droplet size={17} color={colors.inkMuted} />}
                  />
                )}
              />
            </View>
          </Card>

          <Card>
            <Text className="mb-4 text-[15px] font-bold text-[#0F172A]">Contact & Address</Text>
            <View className="gap-4">
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Email Address"
                    placeholder="Enter your email address"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.email?.message}
                    leftIcon={<Mail size={17} color={colors.inkMuted} />}
                  />
                )}
              />

              <Controller
                control={control}
                name="address"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Street Address"
                    placeholder="Flat or house no., street, and area"
                    multiline
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    leftIcon={<MapPin size={17} color={colors.inkMuted} />}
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
                  />
                )}
              />
            </View>
          </Card>

          <View className="mt-2">
            <Button
              title={copy.actions.saveChanges}
              size="lg"
              fullWidth
              loading={updateProfile.isPending}
              onPress={handleSubmit(onSubmit)}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
