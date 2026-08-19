import React, { useEffect, useState, useRef } from 'react';
import { View, ActivityIndicator, AppState } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';

import RootNavigator from './src/navigation/RootNavigator';
import LockScreen from './src/screens/Security/LockScreen';
import { useThemeStore } from './src/store/useThemeStore';
import { initDatabase, getSetting } from './src/database/db';

export default function App() {
  const isDark = useThemeStore((state) => state.isDark);
  const [dbReady, setDbReady] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    async function prepare() {
      try {
        await initDatabase();
        await checkAppLock();
      } catch (e) {
        console.warn('Database initialization error:', e);
      } finally {
        setDbReady(true);
      }
    }
    prepare();
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', async (nextAppState) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        await checkAppLock();
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const checkAppLock = async () => {
    try {
      const bio = await getSetting('security_biometric_enabled');
      const pinEn = await getSetting('security_pin_enabled');
      if (bio === 'true' || pinEn === 'true') {
        setIsLocked(true);
      }
    } catch (e) {
      console.warn('Check app lock error:', e);
    }
  };

  if (!dbReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FAF7FD' }}>
        <ActivityIndicator size="large" color="#00007B" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        {isLocked ? (
          <LockScreen onUnlock={() => setIsLocked(false)} />
        ) : (
          <NavigationContainer>
            <RootNavigator />
          </NavigationContainer>
        )}
        <StatusBar style={isDark ? 'light' : 'dark'} />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

