import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';

import MainTabNavigator from './MainTabNavigator';
import OnboardingScreen from '../screens/Onboarding/OnboardingScreen';
import AddTransactionScreen from '../screens/AddTransaction/AddTransactionScreen';
import BackupScreen from '../screens/Backup/BackupScreen';
import CategoriesScreen from '../screens/Categories/CategoriesScreen';
import ProfileScreen from '../screens/Settings/ProfileScreen';
import NotificationsScreen from '../screens/Settings/NotificationsScreen';
import SecurityScreen from '../screens/Settings/SecurityScreen';
import { useColors } from '../theme/useColors';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const colors = useColors();
  const [isLoading, setIsLoading] = useState(true);
  const [initialRoute, setInitialRoute] = useState('MainTabs');

  useEffect(() => {
    checkOnboarding();
  }, []);

  const checkOnboarding = async () => {
    try {
      const completed = await AsyncStorage.getItem('onboarding_completed');
      if (!completed) {
        setInitialRoute('Onboarding');
      } else {
        setInitialRoute('MainTabs');
      }
    } catch (e) {
      console.error('AsyncStorage checking error:', e);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      <Stack.Screen name="Backup" component={BackupScreen} />
      <Stack.Screen name="Categories" component={CategoriesScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="Security" component={SecurityScreen} />

      <Stack.Screen
        name="AddTransaction"
        component={AddTransactionScreen}
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />

    </Stack.Navigator>
  );
}

