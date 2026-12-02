export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  const ts = Date.now().toString(36).toUpperCase().slice(-5);
  return `${prefix}_${ts}${rand}`;
}

export function generateBookingCode(): string {
  const year = new Date().getFullYear();
  const num = Math.floor(1000 + Math.random() * 8999);
  return `CLB-${year}-${num}`;
}

export function generateReportNumber(): string {
  const year = new Date().getFullYear();
  const num = Math.floor(10000 + Math.random() * 89999);
  return `RPT-${year}-${num}`;
}

export function generateDemoTxnRef(): string {
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `DEMO-TXN-${rand}`;
}

export function generateMrn(sequenceHint?: number): string {
  const suffix = sequenceHint ?? Math.floor(2000 + Math.random() * 7999);
  return `CLB-MRN-${suffix}`;
}
