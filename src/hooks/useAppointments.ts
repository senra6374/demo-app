import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CollectionMethod, CreateBookingInput, LabStage } from '@/models/appointment';
import { repositories } from '@/repositories';
import { useAuth } from '@/providers/AuthProvider';

export function useAppointments() {
  const { patient } = useAuth();
  return useQuery({
    queryKey: ['appointments', patient?.id],
    queryFn: () => repositories.appointment.getAppointmentsForPatient(patient!.id),
    enabled: Boolean(patient?.id),
  });
}

export function useAppointmentDetail(appointmentId: string) {
  return useQuery({
    queryKey: ['appointment', appointmentId],
    queryFn: () => repositories.appointment.getAppointmentById(appointmentId),
    enabled: Boolean(appointmentId),
  });
}

export function useAvailableSlots(date: string, collectionMethod: CollectionMethod) {
  const { patient } = useAuth();
  return useQuery({
    queryKey: ['slots', date, collectionMethod, patient?.id],
    queryFn: () =>
      repositories.appointment.getAvailableSlots({
        date,
        collectionMethod,
        patientId: patient!.id,
      }),
    enabled: Boolean(date && patient?.id),
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateBookingInput) => repositories.appointment.createBooking(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      queryClient.invalidateQueries({ queryKey: ['slots'] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

export function useCancelAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (appointmentId: string) =>
      repositories.appointment.cancelAppointment(appointmentId),
    onSuccess: (_data, appointmentId) => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      queryClient.invalidateQueries({ queryKey: ['appointment', appointmentId] });
      queryClient.invalidateQueries({ queryKey: ['slots'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

export function useAdvanceLabStageDemo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      appointmentId,
      targetStage,
    }: {
      appointmentId: string;
      targetStage?: LabStage;
    }) => repositories.appointment.advanceLabStageDemo(appointmentId, targetStage),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      queryClient.invalidateQueries({ queryKey: ['appointment', vars.appointmentId] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}
