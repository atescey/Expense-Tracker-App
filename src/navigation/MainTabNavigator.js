import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import DashboardScreen from "../screens/Dashboard/DashboardScreen";
import TransactionsScreen from "../screens/Transactions/TransactionsScreen";
import StatisticsScreen from "../screens/Statistics/StatisticsScreen";
import SettingsScreen from "../screens/Settings/SettingsScreen";
import { lightColors } from "../theme/colors";

const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Dashboard: "home",
  Transactions: "list",
  Statistics: "pie-chart",
  Settings: "settings",
};

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: lightColors.primary,
        tabBarInactiveTintColor: lightColors.textSecondary,
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={TAB_ICONS[route.name]} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ title: "Ana Sayfa" }} />
      <Tab.Screen name="Transactions" component={TransactionsScreen} options={{ title: "İşlemler" }} />
      <Tab.Screen name="Statistics" component={StatisticsScreen} options={{ title: "İstatistik" }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: "Ayarlar" }} />
    </Tab.Navigator>
  );
}
