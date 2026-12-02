import React from 'react';
import { Dimensions } from 'react-native';
import { render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import SplashScreen from '../../app/index';
import { appConfig } from '@/config/appConfig';

describe('Clean Diagnostic Centre Splash Screen', () => {
  const initialMetrics = {
    frame: { x: 0, y: 0, width: 390, height: 844 },
    insets: { top: 47, left: 0, right: 0, bottom: 34 },
  };

  it('renders brand emblem, wordmark, subtitle, tagline, and loading indicator', async () => {
    const { getByText, getByLabelText } = await render(
      <SafeAreaProvider initialMetrics={initialMetrics}>
        <SplashScreen />
      </SafeAreaProvider>
    );

    await waitFor(() => {
      expect(getByText(appConfig.BRANDING.brandPrefix)).toBeTruthy();
      expect(getByText(appConfig.BRANDING.brandSuffix)).toBeTruthy();
      expect(getByText(appConfig.BRANDING.centreSubtitle)).toBeTruthy();
      expect(getByText(appConfig.BRANDING.splashTagline)).toBeTruthy();
      expect(getByText(appConfig.BRANDING.loadingText)).toBeTruthy();
      expect(getByLabelText(`${appConfig.APP_NAME} logo`)).toBeTruthy();
      expect(getByLabelText('Loading')).toBeTruthy();
    });
  });

  it.each([
    ['Small Android', 360, 640],
    ['Standard Android', 390, 844],
    ['Notched iPhone Pro Max', 430, 932],
  ])('renders cleanly on %s (%dx%d)', async (_label, width, height) => {
    jest.spyOn(Dimensions, 'get').mockReturnValue({
      width,
      height,
      scale: 2,
      fontScale: 1,
    });

    const { getByText } = await render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width, height },
          insets: { top: 44, left: 0, right: 0, bottom: 24 },
        }}
      >
        <SplashScreen />
      </SafeAreaProvider>
    );

    await waitFor(() => {
      expect(getByText(appConfig.BRANDING.loadingText)).toBeTruthy();
    });
  });
});
