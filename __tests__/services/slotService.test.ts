import { SEED_APPOINTMENTS } from '@/data/mock/appointments';
import { AppError } from '@/models/errors';
import {
  assertSlotAvailableForBooking,
  computeSlotAvailability,
} from '@/services/slotService';
import { getOffsetIsoDate } from '@/utils/formatters';

describe('slotService', () => {
  it('blocks duplicate booking for the same patient, date, and slot', () => {
    const today = getOffsetIsoDate(0);
    // pat_01 already has apt_02 on today at slot_0900
    const slots = computeSlotAvailability({
      date: today,
      collectionMethod: 'CENTRE_VISIT',
      patientId: 'pat_01',
      existingAppointments: SEED_APPOINTMENTS,
    });

    const slot0900 = slots.find((s) => s.id === 'slot_0900')!;
    expect(slot0900.alreadyBookedByPatient).toBe(true);
    expect(slot0900.isAvailable).toBe(false);

    expect(() =>
      assertSlotAvailableForBooking({
        date: today,
        slotId: 'slot_0900',
        collectionMethod: 'CENTRE_VISIT',
        patientId: 'pat_01',
        existingAppointments: SEED_APPOINTMENTS,
      })
    ).toThrow(AppError);
  });

  it('does not block cancelled slots', () => {
    const pastDate = getOffsetIsoDate(-5); // apt_04 is CANCELLED on slot_1030
    const slots = computeSlotAvailability({
      date: pastDate,
      collectionMethod: 'CENTRE_VISIT',
      patientId: 'pat_01',
      existingAppointments: SEED_APPOINTMENTS,
    });

    const slot1030 = slots.find((s) => s.id === 'slot_1030')!;
    expect(slot1030.alreadyBookedByPatient).toBe(false);
    expect(slot1030.isAvailable).toBe(true);
  });
});
