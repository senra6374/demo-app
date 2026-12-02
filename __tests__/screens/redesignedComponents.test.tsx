import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Appointment } from '@/models/appointment';
import { AppNotification } from '@/models/notification';
import { LabReport } from '@/models/report';
import { DiagnosticTest } from '@/models/test';
import { OtpInput } from '@/components/ui/OtpInput';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import { ErrorState } from '@/components/ui/ErrorState';
import { BundleSavingsBanner } from '@/components/domain/BundleSavingsBanner';
import { DateSelector } from '@/components/domain/DateSelector';
import { TimeSlotSelector } from '@/components/domain/TimeSlotSelector';
import { TestCard } from '@/components/domain/TestCard';
import { AppointmentCard } from '@/components/domain/AppointmentCard';
import { ReportCard } from '@/components/domain/ReportCard';
import { NotificationItem } from '@/components/domain/NotificationItem';

const smallAndroidMetrics = {
  frame: { x: 0, y: 0, width: 360, height: 640 },
  insets: { top: 24, left: 0, right: 0, bottom: 16 },
};

const sampleTest: DiagnosticTest = {
  id: 'test_cbc',
  code: 'CBC-01',
  name: 'Complete Blood Count (CBC)',
  shortName: 'CBC',
  categoryId: 'hematology',
  categoryName: 'Hematology',
  description: 'Evaluates red blood cells, white blood cells, and platelets.',
  price: 450,
  sampleType: 'Blood (EDTA)',
  fastingRequired: false,
  preparationInstructions: ['Stay hydrated before sample collection.'],
  estimatedTurnaroundText: 'Same day (6 hrs)',
  turnaroundHours: 6,
  isPopular: true,
  parameters: [
    {
      id: 'p1',
      name: 'Hemoglobin',
      unit: 'g/dL',
      referenceMin: 13,
      referenceMax: 17,
      referenceText: '13.0 - 17.0 g/dL',
      patientFriendlyNote: 'Oxygen-carrying protein in red blood cells.',
    },
  ],
  isDemoRecord: true,
};

const sampleAppointment: Appointment = {
  id: 'apt_1',
  bookingCode: 'CLB-2026-101',
  patientId: 'pat_01',
  patientSnapshot: {
    fullName: 'Aarav Sharma',
    phone: '9876543210',
    age: 34,
    gender: 'MALE',
  },
  testIds: ['test_cbc'],
  testSnapshots: [
    {
      id: 'test_cbc',
      code: 'CBC-01',
      name: 'Complete Blood Count (CBC)',
      price: 450,
      sampleType: 'Blood (EDTA)',
    },
  ],
  appointmentDate: '2026-12-03',
  slotId: 'slot_m1',
  slotLabel: '07:00 AM - 08:00 AM',
  collectionMethod: 'CENTRE_VISIT',
  status: 'UPCOMING',
  currentLabStage: 'SAMPLE_RECEIVED_IN_LAB',
  labTimeline: [],
  pricing: {
    subtotal: 450,
    discountAmount: 0,
    homeCollectionFee: 0,
    totalAmount: 450,
  },
  paymentId: 'pay_1',
  paymentMethod: 'UPI',
  paymentStatus: 'SIMULATED_PAID',
  isDemoRecord: true,
  createdAt: '2026-12-02T09:00:00.000Z',
  updatedAt: '2026-12-02T09:00:00.000Z',
};

const readyReport: LabReport = {
  id: 'rpt_1',
  reportNumber: 'RPT-2026-901',
  appointmentId: 'apt_1',
  bookingCode: 'CLB-2026-101',
  patientId: 'pat_01',
  patientSnapshot: {
    fullName: 'Aarav Sharma',
    mrn: 'CLB-MRN-1001',
    age: 34,
    gender: 'MALE',
  },
  testNames: ['Complete Blood Count (CBC)'],
  status: 'PUBLISHED',
  isVerified: true,
  collectedAt: '2026-12-02T09:00:00.000Z',
  publishedAt: '2026-12-02T15:00:00.000Z',
  sections: [],
  disclaimer: 'Demo disclaimer.',
  isDemoRecord: true,
};

const processingReport: LabReport = {
  ...readyReport,
  id: 'rpt_2',
  reportNumber: 'RPT-2026-902',
  status: 'PENDING_VERIFICATION',
  isVerified: false,
  publishedAt: undefined,
};

describe('Redesigned UI & Domain Components', () => {
  it('renders interactive OtpInput and updates digits', async () => {
    const onChangeText = jest.fn();
    const { getByLabelText } = await render(<OtpInput value="123" onChangeText={onChangeText} />);

    const input = getByLabelText('6-digit OTP input');
    await fireEvent.changeText(input, '123456');
    expect(onChangeText).toHaveBeenCalledWith('123456');
  });

  it('renders SegmentedTabs and invokes onChange', async () => {
    const onChange = jest.fn();
    const { getByText } = await render(
      <SegmentedTabs
        items={[
          { key: 'UPCOMING', label: 'Upcoming', count: 2 },
          { key: 'COMPLETED', label: 'Completed', count: 1 },
        ]}
        value="UPCOMING"
        onChange={onChange}
      />
    );

    await fireEvent.press(getByText('Completed (1)'));
    expect(onChange).toHaveBeenCalledWith('COMPLETED');
  });

  it('renders DateSelector and TimeSlotSelector grouped by period', async () => {
    const onSelectDate = jest.fn();
    const onSelectSlot = jest.fn();

    const { getByText } = await render(
      <SafeAreaProvider initialMetrics={smallAndroidMetrics}>
        <DateSelector
          options={[
            { isoDate: '2026-12-02', dayName: 'Wed', dateLabel: 'Dec 02' },
            { isoDate: '2026-12-03', dayName: 'Thu', dateLabel: 'Dec 03' },
          ]}
          selectedDate="2026-12-02"
          onSelect={onSelectDate}
        />
        <TimeSlotSelector
          slots={[
            {
              id: 'm1',
              label: '07:00 AM - 08:00 AM',
              period: 'MORNING',
              startHour: 7,
              capacity: 2,
              bookedCount: 0,
              remaining: 2,
              isAvailable: true,
              alreadyBookedByPatient: false,
            },
            {
              id: 'e1',
              label: '05:00 PM - 06:00 PM',
              period: 'EVENING',
              startHour: 17,
              capacity: 2,
              bookedCount: 2,
              remaining: 0,
              isAvailable: false,
              alreadyBookedByPatient: false,
            },
          ]}
          selectedSlotId=""
          onSelect={onSelectSlot}
        />
      </SafeAreaProvider>
    );

    expect(getByText('Today')).toBeTruthy();
    expect(getByText('Morning')).toBeTruthy();
    expect(getByText('Evening')).toBeTruthy();
    expect(getByText('Unavailable')).toBeTruthy();

    await fireEvent.press(getByText('07:00 AM - 08:00 AM'));
    expect(onSelectSlot).toHaveBeenCalledWith('m1');
  });

  it('renders BundleSavingsBanner in progress and unlocked states', async () => {
    const { getByText, rerender } = await render(
      <BundleSavingsBanner itemCount={1} subtotal={450} discountAmount={0} />
    );
    expect(getByText('Save 10% on Multi-Test Bookings')).toBeTruthy();

    await rerender(<BundleSavingsBanner itemCount={3} subtotal={2200} discountAmount={220} />);
    expect(getByText('10% Bundle Savings Applied')).toBeTruthy();
  });

  it('renders TestCard, AppointmentCard, ReportCard (Ready & Processing), NotificationItem, and ErrorState', async () => {
    const notification: AppNotification = {
      id: 'n1',
      patientId: 'pat_01',
      title: 'Report Ready: CLB-2026-101',
      body: 'Your verified PDF report is ready to view.',
      category: 'REPORT',
      read: false,
      createdAt: '2026-12-02T10:00:00.000Z',
      isDemoRecord: true,
    };

    const onRetry = jest.fn();
    const onDownload = jest.fn();
    const { getByText } = await render(
      <SafeAreaProvider initialMetrics={smallAndroidMetrics}>
        <TestCard
          test={sampleTest}
          inCart={false}
          onPress={jest.fn()}
          onToggleCart={jest.fn()}
        />
        <TestCard
          test={sampleTest}
          variant="compact"
          inCart
          onPress={jest.fn()}
          onToggleCart={jest.fn()}
        />
        <AppointmentCard appointment={sampleAppointment} onPress={jest.fn()} />
        <ReportCard report={readyReport} onPress={jest.fn()} onDownloadPdf={onDownload} />
        <ReportCard report={processingReport} onPress={jest.fn()} />
        <NotificationItem item={notification} onPress={jest.fn()} />
        <ErrorState message="Network unavailable" onRetry={onRetry} />
      </SafeAreaProvider>
    );

    expect(getByText('Upcoming')).toBeTruthy();
    expect(getByText('Ready')).toBeTruthy();
    expect(getByText('Processing')).toBeTruthy();
    expect(getByText('Report Ready: CLB-2026-101')).toBeTruthy();

    await fireEvent.press(getByText('Download PDF'));
    expect(onDownload).toHaveBeenCalled();

    await fireEvent.press(getByText('Try Again'));
    expect(onRetry).toHaveBeenCalled();
  });
});
