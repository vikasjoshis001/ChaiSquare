/**
 * Root layout for the Chai Square app.
 * Sets up providers, fonts, and navigation.
 */

import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet, Appearance } from 'react-native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins';
import { useDatabase } from '../src/hooks/useDatabase';
import { useThemeStore } from '../src/stores/useThemeStore';
import { useAppStore } from '../src/stores/useAppStore';
import { useColors } from '../src/hooks/useTheme';
import { COLORS } from '../src/constants/theme';

// Prevent splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

function AppContent() {
  const colors = useColors();
  const { isReady: isDbReady } = useDatabase();
  const setInitialized = useAppStore((state) => state.setInitialized);

  useEffect(() => {
    if (isDbReady) {
      setInitialized(true);
      SplashScreen.hideAsync();
    }
  }, [isDbReady, setInitialized]);

  if (!isDbReady) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'default',
        gestureEnabled: true,
        fullScreenGestureEnabled: true,
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="stock/add"
        options={{
          presentation: 'modal',
          animation: 'default',
          gestureEnabled: true,
          fullScreenGestureEnabled: true,
        }}
      />
      <Stack.Screen
        name="stock/[id]"
        options={{
          animation: 'default',
          gestureEnabled: true,
        }}
      />
      <Stack.Screen
        name="stock/history/[id]"
        options={{
          animation: 'default',
          gestureEnabled: true,
        }}
      />
      <Stack.Screen
        name="backup"
        options={{
          animation: 'default',
          gestureEnabled: true,
        }}
      />
      <Stack.Screen
        name="categories"
        options={{
          animation: 'default',
          gestureEnabled: true,
        }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    'Poppins-Regular': Poppins_400Regular,
    'Poppins-Medium': Poppins_500Medium,
    'Poppins-SemiBold': Poppins_600SemiBold,
    'Poppins-Bold': Poppins_700Bold,
  });

  const updateSystemColorScheme = useThemeStore(
    (state) => state.updateSystemColorScheme
  );

  // Listen for system theme changes
  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      updateSystemColorScheme(colorScheme);
    });

    return () => subscription.remove();
  }, [updateSystemColorScheme]);

  if (!fontsLoaded) {
    return (
      <View style={[styles.loading, { backgroundColor: COLORS.dark.background }]}>
        <ActivityIndicator size="large" color={COLORS.dark.primary} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <AppContent />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
