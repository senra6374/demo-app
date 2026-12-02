import '../global.css';
import React, { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AppProviders } from '@/providers/AppProviders';
import { useAuth } from '@/providers/AuthProvider';

const SPLASH_MIN_DURATION_MS = 1400;
const SPLASH_REDUCED_DURATION_MS = 250;

function RootNavigationGuard() {
  const { isHydrating, hasSeenOnboarding, session } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const [splashDelayDone, setSplashDelayDone] = useState(false);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduced) => {
        if (!active) return;
        const delay = reduced ? SPLASH_REDUCED_DURATION_MS : SPLASH_MIN_DURATION_MS;
        timer = setTimeout(() => {
          if (active) setSplashDelayDone(true);
        }, delay);
      })
      .catch(() => {
        if (!active) return;
        timer = setTimeout(() => {
          if (active) setSplashDelayDone(true);
        }, SPLASH_MIN_DURATION_MS);
      });

    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (isHydrating || !splashDelayDone) return;

    const firstSegment = segments[0] as string | undefined;
    const inOnboarding = firstSegment === '(onboarding)';
    const inAuth = firstSegment === '(auth)';

    if (!hasSeenOnboarding) {
      if (!inOnboarding) {
        router.replace('/(onboarding)');
      }
      return;
    }

    if (!session) {
      if (!inAuth) {
        router.replace('/(auth)/login');
      }
      return;
    }

    if (!firstSegment || inOnboarding || inAuth) {
      router.replace('/(tabs)/home');
    }
  }, [hasSeenOnboarding, isHydrating, router, segments, session, splashDelayDone]);

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#F6F8FB' },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" options={{ animation: 'fade' }} />
        <Stack.Screen name="(onboarding)" options={{ animation: 'fade' }} />
        <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="test/[id]" />
        <Stack.Screen name="cart" />
        <Stack.Screen name="booking/index" />
        <Stack.Screen name="checkout" />
        <Stack.Screen name="appointment/[id]" />
        <Stack.Screen name="report/[id]" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="profile/edit" />
        <Stack.Screen name="profile/preferences" />
        <Stack.Screen name="profile/support" />
        <Stack.Screen name="profile/legal" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <AppProviders>
      <RootNavigationGuard />
    </AppProviders>
  );
}
