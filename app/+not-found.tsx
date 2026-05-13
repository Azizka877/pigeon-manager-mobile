import { View, Text, StyleSheet } from 'react-native'
import { Link } from 'expo-router'

export default function NotFoundScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>404</Text>
      <Text style={styles.subtitle}>Page non trouvée</Text>
      <Link href="/" style={styles.link}>
        <Text style={styles.linkText}>Retour à l'accueil</Text>
      </Link>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  title: { fontSize: 48, fontWeight: 'bold', color: '#2563EB' },
  subtitle: { fontSize: 18, color: '#6B7280', marginTop: 8 },
  link: { marginTop: 24 },
  linkText: { color: '#2563EB', fontSize: 16, fontWeight: '600' },
})