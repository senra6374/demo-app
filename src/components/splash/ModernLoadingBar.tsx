import React, { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { appConfig } from '@/config/appConfig';
import { colors } from '@/theme/tokens';

interface ModernLoadingBarProps {
  reduceMotion: boolean;
}

const TRACK_WIDTH = 120;
const PILL_WIDTH = 44;

export function ModernLoadingBar({ reduceMotion }: ModernLoadingBarProps) {
  const slide = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduceMotion) return;

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(slide, {
          toValue: TRACK_WIDTH - PILL_WIDTH,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(slide, {
          toValue: 0,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [reduceMotion, slide]);

  return (
    <View style={styles.container}>
      {reduceMotion ? (
        <ActivityIndicator size="small" color={colors.primary} accessibilityLabel="Loading" />
      ) : (
        <View style={styles.track} accessibilityLabel="Loading">
          <Animated.View style={[styles.pill, { transform: [{ translateX: slide }] }]} />
        </View>
      )}
      <Text style={styles.label}>{appConfig.BRANDING.loadingText}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  track: {
    width: TRACK_WIDTH,
    height: 3,
    borderRadius: 999,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  pill: {
    width: PILL_WIDTH,
    height: 3,
    borderRadius: 999,
    backgroundColor: colors.teal,
  },
  label: {
    marginTop: 12,
    fontSize: 12,
    fontWeight: '500',
    color: colors.inkMuted,
  },
});
