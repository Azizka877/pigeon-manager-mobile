import { Tabs } from 'expo-router'
import { useAuthStore } from '@/stores/authStore'
import { Redirect } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

export default function DashboardLayout() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  if (!isAuthenticated) {
    return <Redirect href="/(public)/login" />
  }

  return (
    <Tabs
      screenOptions={({ route }) => ({
        
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home'
          
          if (route.name === 'index') iconName = focused ? 'home' : 'home-outline'
          else if (route.name === 'pigeons') iconName = focused ? 'logo-twitter' : 'logo-twitter'
          else if (route.name === 'cages') iconName = focused ? 'grid' : 'grid-outline'
          else if (route.name === 'couples') iconName = focused ? 'heart' : 'heart-outline'
          else if (route.name === 'reproductions') iconName = focused ? 'egg' : 'egg-outline'
          else if (route.name === 'sorties') iconName = focused ? 'exit' : 'exit-outline'
          else if (route.name === 'profile') iconName = focused ? 'person' : 'person-outline'
          
          return <Ionicons name={iconName} size={size} color={color} />
        },
        tabBarActiveTintColor: '#2196F3',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tabs.Screen name="index" options={{ title: 'Accueil' }} />
      <Tabs.Screen name="pigeons" options={{ title: 'Pigeons' }} />
      <Tabs.Screen name="cages" options={{ title: 'Cages' }} />
      <Tabs.Screen name="couples" options={{ title: 'Couples' }} />
      <Tabs.Screen name="reproductions" options={{ title: 'Repro' }} />
      <Tabs.Screen name="sorties" options={{ title: 'Sorties' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil' }} />
    </Tabs>
  )
}