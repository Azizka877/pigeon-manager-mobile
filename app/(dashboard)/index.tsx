import { View, Text, ScrollView, Pressable, StyleSheet, Dimensions } from 'react-native'
import { usePigeons } from '@/hooks/usePigeons'
import { useCages } from '@/hooks/useCages'
import { useReproductions } from '@/hooks/useReproductions'
import { useAuthStore } from '@/stores/authStore'
import { Link } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

const { width } = Dimensions.get('window')

function StatCard({ icon, value, label, color }: { icon: keyof typeof Ionicons.glyphMap; value: number; label: string; color: string }) {
  return (
    <View style={[styles.statCard, { borderTopColor: color }]}>
      <View style={[styles.iconCircle, { backgroundColor: color + '15' }]}>
        <Ionicons name={icon} size={28} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  )
}

function CageMiniCard({ cage }: { cage: any }) {
  const getStatusStyle = (statut: string) => {
    switch (statut) {
      case 'libre': return { bg: '#DCFCE7', text: '#166534', label: 'Libre' }
      case 'seul': return { bg: '#DBEAFE', text: '#1E40AF', label: 'Seul' }
      case 'couple': return { bg: '#F3E8FF', text: '#7C3AED', label: 'Couple' }
      default: return { bg: '#F3F4F6', text: '#6B7280', label: statut }
    }
  }

  const status = getStatusStyle(cage.statut_actuel)

  return (
    <Link href={`/(dashboard)/cages/${cage.id}`} asChild>
      <Pressable style={styles.cageMiniCard}>
        <View style={[styles.cageIconBox, { backgroundColor: status.bg }]}>
          <Ionicons name="grid" size={24} color={status.text} />
        </View>
        <Text style={styles.cageNumero}>Cage {cage.numero}</Text>
        <View style={[styles.cageBadge, { backgroundColor: status.bg }]}>
          <Text style={[styles.cageBadgeText, { color: status.text }]}>{status.label}</Text>
        </View>
      </Pressable>
    </Link>
  )
}

export default function DashboardScreen() {
  const user = useAuthStore((s) => s.user)
  const { data: pigeons } = usePigeons()
  const { data: cages } = useCages()
  const { data: reproductions } = useReproductions()

  const totalPigeons = pigeons?.length || 0
  const cagesActives = cages?.filter(c => c.est_active).length || 0
  const eclosionsAVenir = reproductions?.filter(r => !r.date_eclosion).length || 0

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Bonjour, {user?.first_name || user?.username || 'Éleveur'}</Text>
        <Text style={styles.subtitle}>Tableau de Bord Éleveur</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <StatCard 
          icon="logo-twitter" 
          value={totalPigeons} 
          label="Total Pigeons" 
          color="#2563EB" 
        />
        <StatCard 
          icon="grid" 
          value={cagesActives} 
          label="Cages Actives" 
          color="#16A34A" 
        />
        <StatCard 
          icon="egg" 
          value={eclosionsAVenir} 
          label="Éclosions à Venir" 
          color="#9333EA" 
        />
      </View>

      {/* Mes Cages - Horizontal Scroll */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Mes Cages</Text>
          <Link href="/(dashboard)/cages" asChild>
            <Pressable>
              <Text style={styles.seeAll}>Voir tout</Text>
            </Pressable>
          </Link>
        </View>
        
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.cagesScroll}
        >
          {cages?.slice(0, 5).map(cage => (
            <CageMiniCard key={cage.id} cage={cage} />
          ))}
          <Link href="/(dashboard)/cages/new" asChild>
            <Pressable style={[styles.cageMiniCard, styles.addCageCard]}>
              <Ionicons name="add-circle" size={32} color="#9CA3AF" />
              <Text style={styles.addCageText}>Ajouter</Text>
            </Pressable>
          </Link>
        </ScrollView>
      </View>

      {/* Actions Rapides */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Actions Rapides</Text>
        <View style={styles.actionsGrid}>
          <Link href="/(dashboard)/pigeons/new" asChild>
            <Pressable style={styles.actionCard}>
              <View style={[styles.actionIcon, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="add" size={24} color="#2563EB" />
              </View>
              <Text style={styles.actionText}>Nouveau Pigeon</Text>
            </Pressable>
          </Link>
          
          <Link href="/(dashboard)/reproductions" asChild>
            <Pressable style={styles.actionCard}>
              <View style={[styles.actionIcon, { backgroundColor: '#FAF5FF' }]}>
                <Ionicons name="egg" size={24} color="#9333EA" />
              </View>
              <Text style={styles.actionText}>Nouvelle Repro</Text>
            </Pressable>
          </Link>
          
          <Link href="/(dashboard)/sorties" asChild>
            <Pressable style={styles.actionCard}>
              <View style={[styles.actionIcon, { backgroundColor: '#FEF2F2' }]}>
                <Ionicons name="exit" size={24} color="#DC2626" />
              </View>
              <Text style={styles.actionText}>Sortie</Text>
            </Pressable>
          </Link>
          
          <Link href="/(dashboard)/couples" asChild>
            <Pressable style={styles.actionCard}>
              <View style={[styles.actionIcon, { backgroundColor: '#F0FDF4' }]}>
                <Ionicons name="heart" size={24} color="#16A34A" />
              </View>
              <Text style={styles.actionText}>Nouveau Couple</Text>
            </Pressable>
          </Link>
        </View>
      </View>

      {/* Tâches du jour (mock pour l'instant, tu peux connecter à une vraie API) */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tâches du jour</Text>
        <View style={styles.taskCard}>
          <View style={styles.taskRow}>
            <View style={styles.taskCheckbox}>
              <Ionicons name="square-outline" size={20} color="#9CA3AF" />
            </View>
            <Text style={styles.taskText}>Nourrir les pigeonneaux</Text>
          </View>
          <View style={styles.taskRow}>
            <View style={styles.taskCheckbox}>
              <Ionicons name="checkbox" size={20} color="#16A34A" />
            </View>
            <Text style={[styles.taskText, styles.taskDone]}>Vérifier l'eau Cage A01</Text>
          </View>
          <View style={styles.taskRow}>
            <View style={styles.taskCheckbox}>
              <Ionicons name="checkbox" size={20} color="#16A34A" />
            </View>
            <Text style={[styles.taskText, styles.taskDone]}>Nettoyer Cage A02</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  greeting: { fontSize: 16, color: '#64748B', marginBottom: 4 },
  subtitle: { fontSize: 24, fontWeight: '700', color: '#1E293B' },
  
  statsContainer: { 
    flexDirection: 'row', 
    paddingHorizontal: 16, 
    gap: 12, 
    marginTop: 16,
    marginBottom: 8,
  },
  statCard: { 
    flex: 1, 
    backgroundColor: 'white', 
    borderRadius: 16, 
    padding: 16, 
    alignItems: 'center',
    borderTopWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: { fontSize: 28, fontWeight: '700', color: '#1E293B' },
  statLabel: { fontSize: 12, color: '#64748B', marginTop: 2, textAlign: 'center' },
  
  section: { marginTop: 24, paddingHorizontal: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: '#1E293B' },
  seeAll: { fontSize: 14, color: '#2563EB', fontWeight: '600' },
  
  cagesScroll: { gap: 12, paddingRight: 20 },
  cageMiniCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    width: 120,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cageIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  cageNumero: { fontSize: 14, fontWeight: '600', color: '#1E293B', marginBottom: 6 },
  cageBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  cageBadgeText: { fontSize: 11, fontWeight: '600' },
  addCageCard: { borderStyle: 'dashed', borderWidth: 2, borderColor: '#CBD5E1', backgroundColor: 'transparent' },
  addCageText: { fontSize: 12, color: '#64748B', marginTop: 4 },
  
  actionsGrid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    gap: 12,
  },
  actionCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    width: (width - 52) / 2,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  actionText: { fontSize: 13, fontWeight: '600', color: '#374151', textAlign: 'center' },
  
  taskCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  taskCheckbox: { marginRight: 12 },
  taskText: { fontSize: 15, color: '#374151' },
  taskDone: { textDecorationLine: 'line-through', color: '#9CA3AF' },
})