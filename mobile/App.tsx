import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import LoginScreen from './screens/LoginScreen';
import SuperAdminLoginScreen from './screens/SuperAdminLoginScreen';
import DashboardScreen from './screens/DashboardScreen';
import LearningLibraryScreen from './screens/LearningLibraryScreen';
import SubjectsScreen from './screens/SubjectsScreen';
import ReportsScreen from './screens/ReportsScreen';
import DownloadRequestsScreen from './screens/DownloadRequestsScreen';
import SettingsScreen from './screens/SettingsScreen';
import SuperAdminDashboardScreen from './screens/SuperAdminDashboardScreen';
import HomeScreen from './screens/HomeScreen';
import VideoPlayerScreen from './screens/VideoPlayerScreen';

const Stack = createNativeStackNavigator();
const queryClient = new QueryClient();

export type RootStackParamList = {
  Home: undefined;
  Login: undefined;
  SuperAdminLogin: undefined;
  Dashboard: undefined;
  LearningLibrary: { videoId?: string };
  Subjects: { subjectId?: string };
  Reports: undefined;
  DownloadRequests: undefined;
  Settings: undefined;
  SuperAdminDashboard: undefined;
  VideoPlayer: { videoId: string; videoTitle: string };
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName="Home"
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: '#1e1610' },
            }}
          >
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="SuperAdminLogin" component={SuperAdminLoginScreen} />
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
            <Stack.Screen name="LearningLibrary" component={LearningLibraryScreen} />
            <Stack.Screen name="Subjects" component={SubjectsScreen} />
            <Stack.Screen name="Reports" component={ReportsScreen} />
            <Stack.Screen name="DownloadRequests" component={DownloadRequestsScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="SuperAdminDashboard" component={SuperAdminDashboardScreen} />
            <Stack.Screen 
              name="VideoPlayer" 
              component={VideoPlayerScreen}
              options={{
                headerShown: true,
                headerStyle: { backgroundColor: '#1e1610' },
                headerTintColor: '#d4af37',
                headerTitleStyle: { color: '#e8dcc0' },
              }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
};

export default App;
