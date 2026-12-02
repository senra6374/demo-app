import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { AuthSession } from '@/models/auth';
import { Patient } from '@/models/patient';
import { repositories } from '@/repositories';
import { getStoredJson, setStoredJson } from '@/storage/asyncStorageAdapter';
import { resetDemoDatabase } from '@/storage/seedManager';
import { STORAGE_KEYS } from '@/storage/storageKeys';

interface AuthContextValue {
  isHydrating: boolean;
  hasSeenOnboarding: boolean;
  session: AuthSession | null;
  patient: Patient | null;
  pendingPhone: string | null;
  setPendingPhone: (phone: string | null) => void;
  completeOnboarding: () => Promise<void>;
  completeSignIn: (session: AuthSession, patient?: Patient) => Promise<void>;
  loginAsDemoPatient: (patientId: string) => Promise<void>;
  refreshPatient: () => Promise<void>;
  logout: () => Promise<void>;
  resetDemoState: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [isHydrating, setIsHydrating] = useState(true);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [pendingPhone, setPendingPhone] = useState<string | null>(null);

  const hydrate = useCallback(async () => {
    try {
      const [seen, activeSession] = await Promise.all([
        getStoredJson<boolean>(STORAGE_KEYS.ONBOARDING_SEEN),
        repositories.auth.getSession(),
      ]);
      setHasSeenOnboarding(Boolean(seen));
      if (activeSession) {
        try {
          const loadedPatient = await repositories.patient.getPatientById(activeSession.patientId);
          setSession(activeSession);
          setPatient(loadedPatient);
        } catch {
          await repositories.auth.logout();
          setSession(null);
          setPatient(null);
        }
      }
    } finally {
      setIsHydrating(false);
    }
  }, []);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const completeOnboarding = useCallback(async () => {
    await setStoredJson(STORAGE_KEYS.ONBOARDING_SEEN, true);
    setHasSeenOnboarding(true);
  }, []);

  const completeSignIn = useCallback(
    async (nextSession: AuthSession, loadedPatient?: Patient) => {
      const resolvedPatient =
        loadedPatient ?? (await repositories.patient.getPatientById(nextSession.patientId));
      setSession(nextSession);
      setPatient(resolvedPatient);
      setPendingPhone(null);
      queryClient.invalidateQueries();
    },
    [queryClient]
  );

  const loginAsDemoPatient = useCallback(
    async (patientId: string) => {
      const res = await repositories.auth.loginDemoPatient(patientId);
      setSession(res.session);
      setPatient(res.patient);
      setPendingPhone(null);
      queryClient.invalidateQueries();
    },
    [queryClient]
  );

  const refreshPatient = useCallback(async () => {
    if (!session) return;
    const latest = await repositories.patient.getPatientById(session.patientId);
    setPatient(latest);
  }, [session]);

  const logout = useCallback(async () => {
    await repositories.auth.logout();
    setSession(null);
    setPatient(null);
    setPendingPhone(null);
    queryClient.clear();
  }, [queryClient]);

  const resetDemoState = useCallback(async () => {
    await resetDemoDatabase({ clearAuth: false });
    if (session) {
      try {
        const refreshed = await repositories.patient.getPatientById(session.patientId);
        setPatient(refreshed);
      } catch {
        // If current user was a newly created patient, fall back to primary demo patient
        const fallback = await repositories.auth.loginDemoPatient('pat_01');
        setSession(fallback.session);
        setPatient(fallback.patient);
      }
    }
    queryClient.invalidateQueries();
  }, [queryClient, session]);

  return (
    <AuthContext.Provider
      value={{
        isHydrating,
        hasSeenOnboarding,
        session,
        patient,
        pendingPhone,
        setPendingPhone,
        completeOnboarding,
        completeSignIn,
        loginAsDemoPatient,
        refreshPatient,
        logout,
        resetDemoState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
