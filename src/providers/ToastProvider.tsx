import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react-native';
import { colors } from '@/theme/tokens';

type ToastTone = 'success' | 'error' | 'info';

interface ToastState {
  message: string;
  tone: ToastTone;
}

interface ToastContextValue {
  showToast: (message: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  const showToast = useCallback((message: string, tone: ToastTone = 'info') => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast({ message, tone });
    timerRef.current = setTimeout(() => {
      setToast(null);
    }, 3000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast ? (
        <View
          pointerEvents="none"
          style={{ top: insets.top + 12 }}
          className="absolute left-4 right-4 z-50"
        >
          <View
            className={`flex-row items-center rounded-2xl border px-4 py-3 shadow-md ${
              toast.tone === 'success'
                ? 'border-[#A7F3D0] bg-[#ECFDF5]'
                : toast.tone === 'error'
                ? 'border-[#FECACA] bg-[#FEF2F2]'
                : 'border-[#BAE6FD] bg-[#F0F9FF]'
            }`}
          >
            {toast.tone === 'success' ? (
              <CheckCircle2 size={18} color={colors.success} />
            ) : toast.tone === 'error' ? (
              <AlertCircle size={18} color={colors.danger} />
            ) : (
              <Info size={18} color={colors.info} />
            )}
            <Text
              className={`ml-2.5 flex-1 text-[13px] font-semibold ${
                toast.tone === 'success'
                  ? 'text-[#065F46]'
                  : toast.tone === 'error'
                  ? 'text-[#991B1B]'
                  : 'text-[#075985]'
              }`}
            >
              {toast.message}
            </Text>
          </View>
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
