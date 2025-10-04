import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { enableScreens } from 'react-native-screens';
enableScreens();

// Screens
import HomeScreen from './src/screen/HomeScreen';
import PatientProfileScreen from './src/screen/PatientProfileScreen';
import ExercisePlanScreen from './src/screen/ExercisePlanScreen';
import DoctorContactScreen from './src/screen/DoctorContactScreen';
import RegisterScreen from './src/screen/RegisterScreen';
import SugarTrackerScreen from './src/screen/SugarTrackerScreen';
import LoginScreen from './src/LoginScreen';
import DishRecommendationScreen from './src/screen/DishRecommendationScreen'; // ✅ Dish recommendation tab

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// 🔁 Register stack: includes form + patient profile
const RegisterStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="RegisterForm" component={RegisterScreen} />
    <Stack.Screen name="PatientProfile" component={PatientProfileScreen} />
  </Stack.Navigator>
);

// 📱 Bottom tabs for app post-login
const MainAppTabs = ({ onLogout }) => (
  <Tab.Navigator screenOptions={{ headerShown: false }}>
    <Tab.Screen
      name="Home"
      component={HomeScreen}
      initialParams={{ onLogout }} // 👈 pass param here
    />
    <Tab.Screen name="Exercise" component={ExercisePlanScreen} />
    <Tab.Screen name="Doctors" component={DoctorContactScreen} />
    <Tab.Screen name="Register" component={RegisterStack} />
    <Tab.Screen name="Sugar" component={SugarTrackerScreen} />
    <Tab.Screen name="Food" component={DishRecommendationScreen} />
  </Tab.Navigator>
);


// 🔐 App Entry Point
const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  return (
    <NavigationContainer>
      {isLoggedIn ? (
        <MainAppTabs onLogout={() => setIsLoggedIn(false)} />
      ) : (
        <LoginScreen onLoginSuccess={() => setIsLoggedIn(true)} />
      )}
    </NavigationContainer>
  );
};

export default App;
