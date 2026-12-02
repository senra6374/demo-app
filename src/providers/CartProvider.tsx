import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AppointmentPatientSnapshot, CollectionMethod } from '@/models/appointment';
import { CartSummary } from '@/models/cart';
import { repositories } from '@/repositories';
import { buildCartSummary } from '@/services/pricingService';
import { getStoredJson, setStoredJson } from '@/storage/asyncStorageAdapter';
import { STORAGE_KEYS } from '@/storage/storageKeys';

export interface BookingDraft {
  appointmentDate: string;
  slotId: string;
  slotLabel: string;
  collectionMethod: CollectionMethod;
  patientSnapshot: AppointmentPatientSnapshot;
  notes?: string;
}

interface CartContextValue {
  testIds: string[];
  summary: CartSummary;
  isInCart: (testId: string) => boolean;
  addTest: (testId: string) => Promise<void>;
  removeTest: (testId: string) => Promise<void>;
  toggleTest: (testId: string) => Promise<boolean>;
  clearCart: () => Promise<void>;
  bookingDraft: BookingDraft | null;
  setBookingDraft: (draft: BookingDraft | null) => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [testIds, setTestIds] = useState<string[]>([]);
  const [bookingDraft, setBookingDraft] = useState<BookingDraft | null>(null);

  useEffect(() => {
    getStoredJson<string[]>(STORAGE_KEYS.CART).then((stored) => {
      if (Array.isArray(stored)) {
        setTestIds(stored);
      }
    });
  }, []);

  const { data: allTests = [] } = useQuery({
    queryKey: ['catalogue', 'all'],
    queryFn: () => repositories.catalogue.getTests(),
  });

  const persistIds = useCallback(async (next: string[]) => {
    setTestIds(next);
    await setStoredJson(STORAGE_KEYS.CART, next);
  }, []);

  const isInCart = useCallback((testId: string) => testIds.includes(testId), [testIds]);

  const addTest = useCallback(
    async (testId: string) => {
      if (testIds.includes(testId)) return;
      await persistIds([...testIds, testId]);
    },
    [persistIds, testIds]
  );

  const removeTest = useCallback(
    async (testId: string) => {
      await persistIds(testIds.filter((id) => id !== testId));
    },
    [persistIds, testIds]
  );

  const toggleTest = useCallback(
    async (testId: string): Promise<boolean> => {
      if (testIds.includes(testId)) {
        await removeTest(testId);
        return false;
      }
      await addTest(testId);
      return true;
    },
    [addTest, removeTest, testIds]
  );

  const clearCart = useCallback(async () => {
    await persistIds([]);
    setBookingDraft(null);
  }, [persistIds]);

  const summary = useMemo(() => {
    const idSet = new Set(testIds);
    const selectedTests = allTests.filter((t) => idSet.has(t.id));
    return buildCartSummary(selectedTests);
  }, [allTests, testIds]);

  return (
    <CartContext.Provider
      value={{
        testIds,
        summary,
        isInCart,
        addTest,
        removeTest,
        toggleTest,
        clearCart,
        bookingDraft,
        setBookingDraft,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
