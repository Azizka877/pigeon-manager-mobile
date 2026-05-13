import { Stack } from 'expo-router'

export default function PigeonsLayout() {
  return (
    <Stack>
      <Stack.Screen 
        name="index" 
        options={{ 
          title: 'Pigeons',
          headerShown: false 
        }} 
      />
      <Stack.Screen 
        name="[id]" 
        options={{ 
          title: 'Détail Pigeon',
          headerShown: true,
          headerBackTitle: 'Retour'
        }} 
      />
      {/* <Stack.Screen 
        name="new" 
        options={{ 
          title: 'Nouveau Pigeon',
          headerShown: true,
          presentation: 'modal'
        }} 
      /> */}
    </Stack>
  )
}