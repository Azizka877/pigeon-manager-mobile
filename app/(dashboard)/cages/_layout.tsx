import { Stack } from 'expo-router'

export default function CagesLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      {/* <Stack.Screen name="new" options={{ title: 'Nouvelle Cage', presentation: 'modal' }} /> */}
      <Stack.Screen name="[id]" options={{ headerShown: false }} />
      <Stack.Screen 
        name="[id]/occuper" 
        options={{ 
          title: 'Affecter à la cage',
          presentation: 'modal'
        }} 
      />
    </Stack>
  )
}