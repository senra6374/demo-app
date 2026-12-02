import { AppNotification } from '@/models/notification';

export const SEED_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif_01',
    patientId: 'pat_01',
    title: 'Report Published: CLB-2026-1041',
    body: 'Your verified laboratory report for CBC, Lipid Profile & HbA1c is ready to view and download.',
    category: 'REPORT',
    relatedAppointmentId: 'apt_01',
    relatedReportId: 'rpt_01',
    read: false,
    createdAt: '2026-11-29T15:30:00.000Z',
    isDemoRecord: true,
  },
  {
    id: 'notif_02',
    patientId: 'pat_01',
    title: 'Sample Under Analysis in Lab',
    body: 'Your Thyroid Profile & Vitamin D samples (CLB-2026-1042) are currently processing at ClarityLab.',
    category: 'LAB_STATUS',
    relatedAppointmentId: 'apt_02',
    read: false,
    createdAt: '2026-12-01T12:15:00.000Z',
    isDemoRecord: true,
  },
  {
    id: 'notif_03',
    patientId: 'pat_01',
    title: 'Upcoming Home Collection Scheduled',
    body: 'Fasting Blood Sugar home sample collection is confirmed for 07:30 AM - 08:00 AM.',
    category: 'APPOINTMENT',
    relatedAppointmentId: 'apt_03',
    read: true,
    createdAt: '2026-12-01T10:05:00.000Z',
    isDemoRecord: true,
  },
];
