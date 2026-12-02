import React from 'react';
import { Image, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { appConfig } from '@/config/appConfig';
import { colors } from '@/theme/tokens';

interface ModernBrandHeroProps {
  reduceMotion?: boolean;
}

export function ModernBrandHero(_props: ModernBrandHeroProps) {
  const { width } = useWindowDimensions();
  const scale = Math.min(1.04, Math.max(0.9, width / 390));
  const { BRANDING } = appConfig;

  const badgeSize = Math.round(80 * scale);
  const titleSize = Math.round(32 * scale);

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.emblem,
          {
            width: badgeSize,
            height: badgeSize,
            borderRadius: Math.round(badgeSize * 0.28),
          },
        ]}
      >
        {BRANDING.logoAsset ? (
          <Image
            source={BRANDING.logoAsset}
            style={{ width: badgeSize - 16, height: badgeSize - 16 }}
            resizeMode="contain"
            accessibilityLabel={`${appConfig.APP_NAME} logo`}
          />
        ) : (
          <Svg
            width={Math.round(badgeSize * 0.56)}
            height={Math.round(badgeSize * 0.56)}
            viewBox="0 0 64 64"
            accessibilityLabel={`${appConfig.APP_NAME} logo`}
          >
            <Path
              d="M32 6 C32 6 14 27 14 40 C14 50 22 58 32 58 C42 58 50 50 50 40 C50 27 32 6 32 6 Z"
              fill="#FFFFFF"
            />
            <Rect x="29.5" y="30" width="5" height="16" rx="2" fill={colors.primary} />
            <Rect x="24" y="35.5" width="16" height="5" rx="2" fill={colors.teal} />
          </Svg>
        )}
      </View>

      <View style={styles.wordmarkRow}>
        <Text style={[styles.wordmarkDark, { fontSize: titleSize }]}>
          {BRANDING.brandPrefix}
        </Text>
        <Text style={[styles.wordmarkTeal, { fontSize: titleSize }]}>
          {BRANDING.brandSuffix}
        </Text>
      </View>

      <Text style={styles.subtitle}>{BRANDING.centreSubtitle}</Text>
      <Text style={styles.tagline}>{BRANDING.splashTagline}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emblem: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  wordmarkRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  wordmarkDark: {
    fontWeight: '800',
    letterSpacing: -0.5,
    color: colors.ink,
  },
  wordmarkTeal: {
    fontWeight: '800',
    letterSpacing: -0.5,
    color: colors.teal,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.8,
    color: colors.inkMuted,
  },
  tagline: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: '500',
    color: colors.inkSecondary,
    textAlign: 'center',
  },
});
