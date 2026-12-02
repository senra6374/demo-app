import { copy } from '@/content/copy';

export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'AUTH_ERROR'
  | 'NOT_FOUND'
  | 'SLOT_CONFLICT'
  | 'DUPLICATE_BOOKING'
  | 'REPORT_NOT_READY'
  | 'INVALID_OPERATION'
  | 'STORAGE_ERROR'
  | 'NETWORK_ERROR';

/**
 * Typed application error shared across services, repositories, and UI handlers.
 */
export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly details?: unknown;

  constructor(code: ErrorCode, message: string, details?: unknown) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.details = details;
  }
}

export function getErrorMessage(error: unknown, fallback: string = copy.errors.generic): string {
  if (error instanceof AppError) {
    if (error.code === 'NETWORK_ERROR') return copy.errors.offline;
    return error.message;
  }
  if (error instanceof Error) {
    const lower = error.message.toLowerCase();
    if (lower.includes('network') || lower.includes('offline') || lower.includes('fetch')) {
      return copy.errors.offline;
    }
    return error.message || fallback;
  }
  return fallback;
}
