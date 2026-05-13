import { Stack } from 'expo-router'

export default function CouplesLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="[id]" options={{ title: 'Détail Couple' }} />
      {/* <Stack.Screen name="new" options={{ title: 'Nouvel Accouplement', presentation: 'modal' }} /> */}
    </Stack>
  )
}