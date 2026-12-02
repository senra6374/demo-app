import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { colors } from '@/theme/tokens';

interface BottomSheetModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function BottomSheetModal({
  visible,
  onClose,
  title,
  subtitle,
  children,
}: BottomSheetModalProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/45">
        <Pressable className="flex-1" onPress={onClose} accessibilityLabel="Dismiss sheet" />
        <View
          style={{ paddingBottom: Math.max(24, insets.bottom + 12) }}
          className="max-h-[85%] rounded-t-3xl bg-white px-5 pt-3"
        >
          <View className="mb-4 h-1.5 w-12 self-center rounded-full bg-[#CBD5E1]" />
          <View className="mb-4 flex-row items-start justify-between border-b border-[#F1F5F9] pb-3">
            <View className="flex-1 pr-3">
              <Text className="text-[18px] font-bold text-[#0F172A]">{title}</Text>
              {subtitle ? (
                <Text className="mt-1 text-[13px] text-[#64748B]">{subtitle}</Text>
              ) : null}
            </View>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close modal"
              className="h-10 w-10 items-center justify-center rounded-full bg-[#F1F5F9]"
            >
              <X size={18} color={colors.inkSecondary} />
            </Pressable>
          </View>
          {children}
        </View>
      </View>
    </Modal>
  );
}
