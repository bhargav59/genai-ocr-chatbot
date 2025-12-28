import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Provider as PaperProvider, MD3LightTheme as DefaultTheme } from 'react-native-paper';
import HomeScreen from './screens/HomeScreen';
import ChatScreen from './screens/ChatScreen';
import ScannerScreen from './screens/ScannerScreen';
import EditorScreen from './screens/EditorScreen';
import QRResultScreen from './screens/QRResultScreen';

const Stack = createNativeStackNavigator();

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#6200ee',
    secondary: '#03dac6',
  },
};

export default function App() {
  return (
    <PaperProvider theme={theme}>
      <NavigationContainer>
        <Stack.Navigator 
          initialRouteName="Home"
          screenOptions={{
            headerStyle: {
              backgroundColor: theme.colors.primary,
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'GenAI OCR' }} />
          <Stack.Screen name="Chat" component={ChatScreen} options={{ title: 'Document Chat' }} />
          <Stack.Screen name="Scanner" component={ScannerScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Editor" component={EditorScreen} options={{ title: 'Edit Scan', headerStyle: { backgroundColor: '#000' } }} />
          <Stack.Screen name="QRResult" component={QRResultScreen} options={{ title: 'Scan Result' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}