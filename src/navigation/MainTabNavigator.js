import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import DashboardScreen from '../screens/Dashboard/DashboardScreen';
import TransactionsScreen from '../screens/Transactions/TransactionsScreen';
import StatisticsScreen from '../screens/Statistics/StatisticsScreen';
import SettingsScreen from '../screens/Settings/SettingsScreen';
import { useColors } from '../theme/useColors';

const Tab = createBottomTabNavigator();

const TAB_CONFIG = [
  { name: 'Dashboard', label: 'Ana Sayfa', icon: 'home', component: DashboardScreen },
  { name: 'Transactions', label: 'İşlemler', icon: 'list', component: TransactionsScreen },
  { name: 'Statistics', label: 'İstatistik', icon: 'pie-chart', component: StatisticsScreen },
  { name: 'Settings', label: 'Ayarlar', icon: 'settings', component: SettingsScreen },
];

function CustomTabBar({ state, descriptors, navigation }) {
  const colors = useColors();

  return (
    <View style={styles.tabBarWrapper}>
      <View style={[styles.tabBarContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const tabItem = TAB_CONFIG.find((t) => t.name === route.name);
          if (!tabItem) return null;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              activeOpacity={0.8}
              onPress={onPress}
              style={[
                styles.tabItem,
                isFocused && [styles.activeTabPill, { backgroundColor: colors.primary }],
              ]}
            >
              <Ionicons
                name={isFocused ? tabItem.icon : `${tabItem.icon}-outline`}
                size={20}
                color={isFocused ? colors.textOnPrimary : colors.textSecondary}
              />
              {isFocused ? (
                <Text style={[styles.activeTabLabel, { color: colors.textOnPrimary }]}>
                  {tabItem.label}
                </Text>
              ) : null}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Floating FAB Button for Add Transaction */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => navigation.navigate('AddTransaction')}
        style={[styles.fabButton, { backgroundColor: colors.primary }]}
      >
        <Ionicons name="add" size={28} color={colors.textOnPrimary} />
      </TouchableOpacity>
    </View>
  );
}

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      {TAB_CONFIG.map((tab) => (
        <Tab.Screen
          key={tab.name}
          name={tab.name}
          component={tab.component}
          options={{ title: tab.label }}
        />
      ))}
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBarWrapper: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tabBarContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    paddingHorizontal: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
    marginRight: 12,
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 22,
  },
  activeTabPill: {
    paddingHorizontal: 14,
  },
  activeTabLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 6,
  },
  fabButton: {
    width: 58,
    height: 58,
    borderRadius: 18, // Squircle ~18px radius
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#00007B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
});
