import { StatusBar } from 'expo-status-bar';
import { enableScreens } from 'react-native-screens';
import {
  NavigationContainer,
  DefaultTheme,
  Theme as NavigationTheme,
} from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import TodayScreen from './src/screens/Today';
import CompanionScreen from './src/screens/Companion';
import ChronicleScreen from './src/screens/Chronicle';
import ArcsScreen from './src/screens/Arcs';
import GuildScreen from './src/screens/Guild';
import SettingsScreen from './src/screens/Settings';
import { ThemeProvider, useTheme } from './src/theme/ThemeProvider';
import ErrorBoundary from './src/components/ErrorBoundary';
import { palettes } from './src/theme/palettes';
import { Ionicons } from '@expo/vector-icons';
import { Provider } from 'react-redux';
import { store } from './src/store';
import AppNavigator from './src/navigation/AppNavigator';

enableScreens(true);

const Tab = createBottomTabNavigator();

function RootTabs() {
  const { themeKey } = useTheme();

  const navTheme: NavigationTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: palettes[themeKey].background,
      card: palettes[themeKey].surface,
      text: palettes[themeKey].text,
      border: palettes[themeKey].surface,
      primary: palettes[themeKey].primary,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarIcon: ({ color, size }) => {
            const iconName: keyof typeof Ionicons.glyphMap =
              route.name === 'Today'
                ? 'flash-outline'
                : route.name === 'Companion'
                ? 'heart-circle-outline'
                : route.name === 'Chronicle'
                ? 'book-outline'
                : route.name === 'Arcs'
                ? 'sparkles-outline'
                : route.name === 'Guild'
                ? 'people-outline'
                : 'settings-outline';

            return <Ionicons name={iconName} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Today" component={TodayScreen} />
        <Tab.Screen name="Companion" component={CompanionScreen} />
        <Tab.Screen name="Chronicle" component={ChronicleScreen} />
        <Tab.Screen name="Arcs" component={ArcsScreen} />
        <Tab.Screen name="Guild" component={GuildScreen} />
        <Tab.Screen name="Settings" component={SettingsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <ThemeProvider>
        <AppNavigator />
        <StatusBar style="light" />
        </ThemeProvider>
      </Provider>
    </ErrorBoundary>
  );
}