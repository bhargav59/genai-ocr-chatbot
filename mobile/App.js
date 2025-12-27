import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './screens/HomeScreen';
import ChatScreen from './screens/ChatScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  const [extractedText, setExtractedText] = useState('');
  
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen name="Home">
          {props => <HomeScreen {...props} setExtractedText={setExtractedText} />}
        </Stack.Screen>
        <Stack.Screen name="Chat">
          {props => <ChatScreen {...props} extractedText={extractedText} />}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
