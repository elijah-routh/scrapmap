import { Stack } from 'expo-router';

export default function AccountLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerBackTitle: 'Account',
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Account', headerShown: false }} />
      <Stack.Screen name="list/[category]" options={{ title: 'Browse' }} />
      <Stack.Screen name="place/[placeId]" options={{ title: 'Place' }} />
    </Stack>
  );
}