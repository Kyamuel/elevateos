import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import DashboardScreen from '../screens/Dashboard';
import ProfileScreen from '../screens/Profile';
import HistoryScreen from '../screens/History';
import AchievementsScreen from '../screens/Achievements';
import LoginScreen from '../screens/auth/Login';
import RegisterScreen from '../screens/auth/Register';
import OnboardingScreen from '../screens/auth/Onboarding';
import { Ionicons } from '@expo/vector-icons';

export type AuthStackParamList = {
  Onboarding: undefined;
  Login: undefined;
  Register: undefined;
};

export type AppTabsParamList = {
  Dashboard: undefined;
  Profile: undefined;
  History: undefined;
  Achievements: undefined;
};

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const Tabs = createBottomTabNavigator<AppTabsParamList>();

function AppTabs() {
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => {
          const iconName: keyof typeof Ionicons.glyphMap =
            route.name === 'Dashboard'
              ? 'speedometer-outline'
              : route.name === 'Profile'
              ? 'person-circle-outline'
              : route.name === 'History'
              ? 'time-outline'
              : 'trophy-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tabs.Screen name="Dashboard" component={DashboardScreen} />
      <Tabs.Screen name="Profile" component={ProfileScreen} />
      <Tabs.Screen name="History" component={HistoryScreen} />
      <Tabs.Screen name="Achievements" component={AchievementsScreen} />
    </Tabs.Navigator>
  );
}

export default function AppNavigator() {
  const user = useSelector((state: RootState) => state.auth.user);
  const onboarded = useSelector((state: RootState) => state.auth.onboardingCompleted);

  return (
    <NavigationContainer>
      {!user || !onboarded ? (
        <AuthStack.Navigator screenOptions={{ headerShown: false }}>
          {!onboarded && (
            <AuthStack.Screen name="Onboarding" component={OnboardingScreen} />
          )}
          <AuthStack.Screen name="Login" component={LoginScreen} />
          <AuthStack.Screen name="Register" component={RegisterScreen} />
        </AuthStack.Navigator>
      ) : (
        <AppTabs />
      )}
    </NavigationContainer>
  );
}