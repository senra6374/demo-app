import { SEED_APPOINTMENTS } from '@/data/mock/appointments';
import { SEED_CATEGORIES } from '@/data/mock/categories';
import { SEED_NOTIFICATIONS } from '@/data/mock/notifications';
import { SEED_PATIENTS } from '@/data/mock/patients';
import { SEED_PAYMENTS } from '@/data/mock/payments';
import { SEED_REPORTS } from '@/data/mock/reports';
import { SEED_TESTS } from '@/data/mock/tests';
import {
  CURRENT_SCHEMA_VERSION,
  STORAGE_KEYS,
} from './storageKeys';
import { getStoredJson, removeStoredKey, setStoredJson } from './asyncStorageAdapter';

let seedPromise: Promise<void> | null = null;

/**
 * Ensures AsyncStorage is initialized with the fictional demo dataset once.
 * Concurrent calls coalesce onto the same promise.
 */
export async function ensureDemoDataSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    const version = await getStoredJson<string>(STORAGE_KEYS.SCHEMA_VERSION);
    if (version === CURRENT_SCHEMA_VERSION) {
      return;
    }
    await seedAllDemoCollections();
  })();

  try {
    await seedPromise;
  } finally {
    seedPromise = null;
  }
}

export async function seedAllDemoCollections(): Promise<void> {
  await Promise.all([
    setStoredJson(STORAGE_KEYS.PATIENTS, SEED_PATIENTS),
    setStoredJson(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES),
    setStoredJson(STORAGE_KEYS.TESTS, SEED_TESTS),
    setStoredJson(STORAGE_KEYS.APPOINTMENTS, SEED_APPOINTMENTS),
    setStoredJson(STORAGE_KEYS.PAYMENTS, SEED_PAYMENTS),
    setStoredJson(STORAGE_KEYS.REPORTS, SEED_REPORTS),
    setStoredJson(STORAGE_KEYS.NOTIFICATIONS, SEED_NOTIFICATIONS),
    setStoredJson(STORAGE_KEYS.SCHEMA_VERSION, CURRENT_SCHEMA_VERSION),
  ]);
}

/**
 * Resets all persisted demo collections back to the clean initial dataset,
 * optionally clearing the active cart and auth session.
 */
export async function resetDemoDatabase(options?: { clearAuth?: boolean }): Promise<void> {
  await removeStoredKey(STORAGE_KEYS.CART);
  if (options?.clearAuth) {
    await removeStoredKey(STORAGE_KEYS.AUTH_SESSION);
  }
  await seedAllDemoCollections();
}
