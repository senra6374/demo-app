import { appConfig } from '@/config/appConfig';

export function formatCurrency(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `${appConfig.CURRENCY_SYMBOL}${safe.toLocaleString(appConfig.DEFAULT_LOCALE)}`;
}

export function formatDateDisplay(isoDate: string): string {
  if (!isoDate) return '—';
  const date = new Date(isoDate.length === 10 ? `${isoDate}T00:00:00` : isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTimeDisplay(isoDateTime?: string): string {
  if (!isoDateTime) return 'Pending';
  const date = new Date(isoDateTime);
  if (Number.isNaN(date.getTime())) return isoDateTime;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function calculateAge(dobIso: string): number {
  const dob = new Date(`${dobIso}T00:00:00`);
  if (Number.isNaN(dob.getTime())) return 30;
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) {
    age -= 1;
  }
  return Math.max(1, age);
}

export function formatPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, '').slice(-10);
  if (digits.length !== 10) return phone;
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
}

export function toIsoDateOnly(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getOffsetIsoDate(daysFromToday: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  return toIsoDateOnly(d);
}

export function formatGenderLabel(gender?: string): string {
  switch (gender) {
    case 'MALE':
      return 'Male';
    case 'FEMALE':
      return 'Female';
    case 'OTHER':
      return 'Other';
    default:
      return gender ?? '—';
  }
}

export function formatPaymentMethodLabel(method?: string): string {
  switch (method) {
    case 'UPI':
      return 'UPI';
    case 'CARD':
      return 'Card';
    case 'CASH_AT_CENTRE':
      return 'Cash at Centre';
    default:
      return method ?? '—';
  }
}

export function formatCollectionMethodLabel(method?: string): string {
  return method === 'HOME_COLLECTION' ? 'Home Sample Collection' : 'Centre Visit';
}

