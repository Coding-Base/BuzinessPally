// App.js
import React, { useEffect, useState, createContext } from 'react';
import { ActivityIndicator, View, StatusBar } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import AuthScreen from './screens/AuthScreen';
import MainTabs from './screens/MainTabs';
import OnboardingScreen from './screens/OnboardingScreen';
import Splash from './components/Splash';
import * as Notifications from 'expo-notifications';

export const UserContext = createContext();
export const SettingsContext = createContext();

const Stack = createStackNavigator();

export default function App() {
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState({ currency: { code: 'NGN', symbol: '₦' }, reminders: { enabled: false, type: 'daily', weekdays: [] } });
  const [isReady, setIsReady] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    // Show splash briefly then load data
    const load = async () => {
      try {
        const u = await AsyncStorage.getItem('@shop_user');
        if (u) setUser(JSON.parse(u));
        const s = await AsyncStorage.getItem('@shop_settings');
        if (s) setSettings(JSON.parse(s));
        const onboard = await AsyncStorage.getItem('@buz_onboard_shown');
        setShowOnboarding(!(onboard === 'true'));
      } catch (e) {
        console.warn(e);
      } finally {
        // keep splash for ~1.4s
        setTimeout(() => {
          setShowSplash(false);
          setIsReady(true);
        }, 1400);
      }
    };
    load();

    Notifications.setNotificationHandler({
      handleNotification: async () => ({ shouldShowAlert: true, shouldPlaySound: false, shouldSetBadge: false })
    });
  }, []);

  if (showSplash) return <Splash />;

  if (!isReady) {
    return (
      <View style={{flex:1,justifyContent:'center',alignItems:'center',backgroundColor:'#f6f7fb'}}>
        <ActivityIndicator size="large" color="#302AF3" />
      </View>
    );
  }

  return (
    <SettingsContext.Provider value={{ settings, setSettings }}>
      <UserContext.Provider value={{ user, setUser }}>
        <NavigationContainer>
          <StatusBar barStyle="dark-content" backgroundColor="#f6f7fb" />
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            {showOnboarding ? (
              <Stack.Screen name="Onboarding" component={OnboardingScreen} />
            ) : user ? (
              <Stack.Screen name="Main" component={MainTabs} />
            ) : (
              <Stack.Screen name="Auth" component={AuthScreen} />
            )}
          </Stack.Navigator>
        </NavigationContainer>
      </UserContext.Provider>
    </SettingsContext.Provider>
  );
}
