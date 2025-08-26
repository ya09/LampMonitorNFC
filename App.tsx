import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './android/app/src/screens/HomeScreen';
import LampScreen from './android/app/src/screens/LampScreen';
import { connectMqtt } from './android/app/src/mqtt';
import { initNfc } from './android/app/src/nfc';

const Stack = createNativeStackNavigator();

export default function App() {
  useEffect(() => {
    connectMqtt();
    initNfc();
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Monitor NFC - Lâmpadas' }} />
        <Stack.Screen name="Lamp" component={LampScreen} options={{ title: 'Dados da Lâmpada' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
