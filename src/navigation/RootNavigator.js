import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainTabNavigator from "./MainTabNavigator";

// Onboarding, AddTransaction (modal) gibi tab bar dışındaki ekranlar burada tanımlanır
const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  // TODO: onboarding tamamlandı mı kontrolü (AsyncStorage/DB) -> ilk açılışta Onboarding, sonra MainTabs
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      {/* Örnek: <Stack.Screen name="Onboarding" component={OnboardingNavigator} /> */}
      {/* AddTransaction bottom sheet modal olarak ayrı bir Provider ile yönetilecek (bkz. src/screens/AddTransaction) */}
    </Stack.Navigator>
  );
}
