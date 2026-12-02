import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { repositories } from '@/repositories';
import { useAuth } from '@/providers/AuthProvider';

export function useNotifications() {
  const { patient } = useAuth();
  return useQuery({
    queryKey: ['notifications', patient?.id],
    queryFn: () => repositories.notification.getNotificationsForPatient(patient!.id),
    enabled: Boolean(patient?.id),
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => repositories.notification.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const { patient } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => repositories.notification.markAllAsRead(patient!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}
