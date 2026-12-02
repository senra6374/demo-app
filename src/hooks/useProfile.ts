import { useMutation } from '@tanstack/react-query';
import { NotificationPreferences, UpdatePatientProfileInput } from '@/models/patient';
import { repositories } from '@/repositories';
import { useAuth } from '@/providers/AuthProvider';

export function useUpdateProfile() {
  const { patient, refreshPatient } = useAuth();
  return useMutation({
    mutationFn: (input: UpdatePatientProfileInput) =>
      repositories.patient.updateProfile(patient!.id, input),
    onSuccess: async () => {
      await refreshPatient();
    },
  });
}

export function useUpdateNotificationPreferences() {
  const { patient, refreshPatient } = useAuth();
  return useMutation({
    mutationFn: (prefs: NotificationPreferences) =>
      repositories.patient.updateNotificationPreferences(patient!.id, prefs),
    onSuccess: async () => {
      await refreshPatient();
    },
  });
}
