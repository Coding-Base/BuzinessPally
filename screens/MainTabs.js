// screens/MainTabs.js
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import DashboardScreen from './DashboardScreen';
import InventoryScreen from './InventoryScreen';
import DailySalesScreen from './DailySalesScreen';
import ReportsScreen from './ReportsScreen';
import SettingsScreen from './SettingsScreen';
import { Ionicons } from '@expo/vector-icons';

const Tab = createBottomTabNavigator();

export default function MainTabs() {
  return (
    <Tab.Navigator screenOptions={({route}) => ({
      headerShown: false,
      tabBarActiveTintColor: '#302AF3'
    })}>
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ tabBarIcon: ({color,size}) => <Ionicons name="home" color={color} size={size}/> }} />
      <Tab.Screen name="Inventory" component={InventoryScreen} options={{ tabBarIcon: ({color,size}) => <Ionicons name="cube" color={color} size={size}/> }} />
      <Tab.Screen name="Sales" component={DailySalesScreen} options={{ tabBarIcon: ({color,size}) => <Ionicons name="cart" color={color} size={size}/> }} />
      <Tab.Screen name="Reports" component={ReportsScreen} options={{ tabBarIcon: ({color,size}) => <Ionicons name="stats-chart" color={color} size={size}/> }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ tabBarIcon: ({color,size}) => <Ionicons name="settings" color={color} size={size}/> }} />
    </Tab.Navigator>
  );
}
