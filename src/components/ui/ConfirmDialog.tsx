import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { Button, ButtonVariant } from './Button';

interface ConfirmDialogProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  description: string;
  icon?: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  confirmVariant?: ButtonVariant;
  loading?: boolean;
  onConfirm: () => void;
}

export function ConfirmDialog({
  visible,
  onClose,
  title,
  description,
  icon,
  confirmLabel,
  cancelLabel = 'Cancel',
  confirmVariant = 'primary',
  loading = false,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 items-center justify-center bg-black/50 px-6">
        <Pressable
          className="absolute inset-0"
          onPress={loading ? undefined : onClose}
          accessibilityLabel="Dismiss dialog"
        />
        <View className="w-full max-w-[400px] rounded-3xl bg-white p-6">
          {icon ? (
            <View className="mb-4 h-14 w-14 items-center justify-center self-center rounded-2xl bg-[#F8FAFC]">
              {icon}
            </View>
          ) : null}
          <Text className="text-center text-[18px] font-bold text-[#0F172A]">{title}</Text>
          <Text className="mt-2 text-center text-[14px] leading-5 text-[#475569]">
            {description}
          </Text>

          <View className="mt-6 flex-row gap-3">
            <View className="flex-1">
              <Button
                title={cancelLabel}
                variant="outline"
                size="md"
                fullWidth
                disabled={loading}
                onPress={onClose}
              />
            </View>
            <View className="flex-1">
              <Button
                title={confirmLabel}
                variant={confirmVariant}
                size="md"
                fullWidth
                loading={loading}
                onPress={onConfirm}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
