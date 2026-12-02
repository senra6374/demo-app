import React, { useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

interface OtpInputProps {
  value: string;
  onChangeText: (next: string) => void;
  length?: number;
  error?: string;
}

export function OtpInput({ value, onChangeText, length = 6, error }: OtpInputProps) {
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);

  const digits = value.replace(/\D/g, '').slice(0, length);

  return (
    <View className="w-full">
      <Pressable
        onPress={() => inputRef.current?.focus()}
        accessibilityRole="button"
        accessibilityLabel={`Enter ${length}-digit verification code`}
        className="relative flex-row justify-between gap-2"
      >
        {Array.from({ length }).map((_, idx) => {
          const char = digits[idx] ?? '';
          const isCurrent = focused && (idx === digits.length || (digits.length === length && idx === length - 1));
          const filled = Boolean(char);

          return (
            <View
              key={idx}
              className={`h-14 flex-1 items-center justify-center rounded-2xl border ${
                error
                  ? 'border-[#DC2626] bg-[#FEF2F2]'
                  : isCurrent
                  ? 'border-[#0F4C81] bg-[#EFF6FF]'
                  : filled
                  ? 'border-[#0D9488] bg-[#F0FDFA]'
                  : 'border-[#CBD5E1] bg-white'
              }`}
            >
              <Text
                className={`text-[20px] font-bold ${
                  error ? 'text-[#DC2626]' : filled ? 'text-[#0F172A]' : 'text-[#94A3B8]'
                }`}
              >
                {char || (isCurrent ? '|' : '•')}
              </Text>
            </View>
          );
        })}

        <TextInput
          ref={inputRef}
          value={digits}
          onChangeText={(txt) => onChangeText(txt.replace(/\D/g, '').slice(0, length))}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          keyboardType="number-pad"
          maxLength={length}
          textContentType="oneTimeCode"
          autoComplete="sms-otp"
          caretHidden
          accessibilityLabel="6-digit OTP input"
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.01,
          }}
        />
      </Pressable>

      {error ? (
        <Text accessibilityLiveRegion="polite" className="mt-2 text-[12px] font-medium text-[#DC2626]">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
