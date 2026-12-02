import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ModernBrandHero } from '@/components/splash/ModernBrandHero';
import { ModernLoadingBar } from '@/components/splash/ModernLoadingBar';

export default function SplashScreen() {
  const [reduceMotion, setReduceMotion] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    let active = true;

    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (!active) return;
        setReduceMotion(enabled);

        if (enabled) {
          fadeAnim.setValue(1);
          return;
        }

        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      })
      .catch(() => {
        fadeAnim.setValue(1);
      });

    return () => {
      active = false;
    };
  }, [fadeAnim]);

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.spacer} />

        <Animated.View style={[styles.centerSection, { opacity: fadeAnim }]}>
          <ModernBrandHero reduceMotion={reduceMotion} />
        </Animated.View>

        <View style={styles.footerSection}>
          <ModernLoadingBar reduceMotion={reduceMotion} />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 24,
  },
  spacer: {
    height: 32,
  },
  centerSection: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerSection: {
    alignItems: 'center',
    paddingBottom: 16,
  },
});
