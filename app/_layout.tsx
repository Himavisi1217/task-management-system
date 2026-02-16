import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import React, { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';

import { auth } from '@/lib/firebase';
import { useAuthStore } from '@/store/authStore';
import { ThemeProvider as CustomThemeProvider } from '@/context/ThemeContext';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const [isInitialized, setIsInitialized] = useState(false);
  const currentUser = useAuthStore((state) => state.currentUser);
  const setCurrentUser = useAuthStore((state) => state.setCurrentUser);

  // Setup auth listener once
  useEffect(() => {
    let isMounted = true;

    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        if (isMounted) {
          setCurrentUser(user);
          setIsInitialized(true);
        }
      },
      (error) => {
        console.error('Auth error:', error);
        if (isMounted) {
          setIsInitialized(true);
        }
      }
    );

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [setCurrentUser]);

  // Navigate based on auth state (only after initialized)
  useEffect(() => {
    if (!isInitialized) return;

    const inAuthGroup = segments[0] === '(tabs)' || segments[0] === 'home';

    if (currentUser && !inAuthGroup) {
      // User is logged in, go to home
      router.replace('/home');
    } else if (!currentUser && inAuthGroup) {
      // User is logged out, go to login
      router.replace('/login');
    }
  }, [currentUser, segments, router, isInitialized]);

  return (
    <CustomThemeProvider>
      <ThemeProvider value={DefaultTheme}>
        <Stack
          screenOptions={{
          }}>
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="admin-login" options={{ headerShown: false }} />
          <Stack.Screen name="setup" options={{ headerShown: false }} />
          <Stack.Screen
            name="register"
            options={{
              title: 'Create Account',
              headerShown: true,
              headerShadowVisible: false,
            }}
          />
          <Stack.Screen name="home" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="settings" options={{ headerShown: false }} />
          <Stack.Screen name="profile" options={{ headerShown: false }} />
          <Stack.Screen name="admin-dashboard" options={{ headerShown: false }} />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </CustomThemeProvider>
  );
}
