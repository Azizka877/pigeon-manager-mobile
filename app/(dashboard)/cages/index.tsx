import { View, Text, FlatList, Pressable, RefreshControl, StyleSheet, Dimensions } from 'react-native'
import { useCages, useLibererCage } from '@/hooks/useCages'
import { useState } from 'react'
import { Link } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

const { width } = Dimensions.get('window')
const CARD_WIDTH = (width - 48) / 2

function CageCard({ cage }: { cage: any }) {
  const libererMutation = useLibererCage()

  const getStatusConfig = (statut: string) => {
    switch (statut) {
      case 'libre': 
        return { 
          color: '#22C55E', 
          bg: '#DCFCE7',
          icon: 'checkmark-circle' as const,
          label: 'Libre',
          barColor: '#22C55E'
        }
      case 'seul': 
        return { 
          color: '#F97316', 
          bg: '#FFEDD5',
          icon: 'person' as const,
          label: 'Occupée',
          barColor: '#F97316'
        }
      case 'couple': 
        return { 
          color: '#3B82F6', 
          bg: '#DBEAFE',
          icon: 'heart' as const,
          label: 'En reproduction',
          barColor: '#3B82F6'
        }
      default: 
        return { 
          color: '#6B7280', 
          bg: '#F3F4F6',
          icon: 'help' as const,
          label: statut,
          barColor: '#6B7280'
        }
    }
  }

  const status = getStatusConfig(cage.statut_actuel)

  return (
    <Link href={`/(dashboard)/cages/${cage.id}`} asChild>
      <Pressable style={styles.card}>
        <Text style={styles.cardTitle}>Cage {cage.numero}</Text>
        
        <View style={styles.cardContent}>
          <View style={styles.statusRow}>
            <Ionicons name="logo-twitter" size={20} color="#9CA3AF" />
            <View style={[styles.statusDot, { backgroundColor: status.color }]} />
            <Text style={[styles.statusText, { color: status.color }]}>
              {status.label}
            </Text>
            <View style={[styles.statusIcon, { backgroundColor: status.bg }]}>
              <Ionicons name={status.icon} size={16} color={status.color} />
            </View>
          </View>

          {/* Barre de statut */}
          <View style={[styles.statusBar, { backgroundColor: status.barColor }]} />
          
          {/* Lignes décoratives */}
          <View style={styles.decorLine1} />
          <View style={styles.decorLine2} />
        </View>

        {/* Bouton libérer si occupée */}
        {cage.statut_actuel !== 'libre' && (
          <Pressable 
            style={styles.libererBtn}
            onPress={(e) => {
              e.stopPropagation()
              libererMutation.mutate(cage.id)
            }}
          >
            <Text style={styles.libererText}>Libérer</Text>
          </Pressable>
        )}
      </Pressable>
    </Link>
  )
}

export default function CagesScreen() {
  const { data: cages, isLoading, refetch } = useCages()
  const [refreshing, setRefreshing] = useState(false)
  const [filter, setFilter] = useState<'all' | 'libre' | 'occupee'>('all')

  const onRefresh = async () => {
    setRefreshing(true)
    await refetch()
    setRefreshing(false)
  }

  const filteredCages = cages?.filter(cage => {
    if (filter === 'all') return true
    if (filter === 'libre') return cage.statut_actuel === 'libre'
    if (filter === 'occupee') return cage.statut_actuel !== 'libre'
    return true
  })

  if (isLoading) {
    return (
      <View style={styles.center}>
        <Ionicons name="grid" size={48} color="#CBD5E1" />
        <Text style={styles.loadingText}>Chargement des cages...</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Gestion des Cages</Text>
        
        {/* Filtre */}
        <Pressable style={styles.filterBtn}>
          <Text style={styles.filterText}>Filtrer par zone</Text>
          <Ionicons name="chevron-down" size={16} color="#3B82F6" />
        </Pressable>
      </View>

      {/* Stats rapides */}
      <View style={styles.statsRow}>
        <Pressable 
          style={[styles.statChip, filter === 'all' && styles.statChipActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.statChipText, filter === 'all' && styles.statChipTextActive]}>
            Toutes ({cages?.length || 0})
          </Text>
        </Pressable>
        <Pressable 
          style={[styles.statChip, filter === 'libre' && styles.statChipActive]}
          onPress={() => setFilter('libre')}
        >
          <Text style={[styles.statChipText, filter === 'libre' && styles.statChipTextActive]}>
            Libres ({cages?.filter(c => c.statut_actuel === 'libre').length || 0})
          </Text>
        </Pressable>
        <Pressable 
          style={[styles.statChip, filter === 'occupee' && styles.statChipActive]}
          onPress={() => setFilter('occupee')}
        >
          <Text style={[styles.statChipText, filter === 'occupee' && styles.statChipTextActive]}>
            Occupées ({cages?.filter(c => c.statut_actuel !== 'libre').length || 0})
          </Text>
        </Pressable>
      </View>

      {/* Grid des cages */}
      <FlatList
        data={filteredCages}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => <CageCard cage={item} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="grid-outline" size={64} color="#CBD5E1" />
            <Text style={styles.emptyText}>Aucune cage</Text>
            <Link href="/(dashboard)/cages/new" asChild>
              <Pressable style={styles.addBtn}>
                <Text style={styles.addBtnText}>Ajouter une cage</Text>
              </Pressable>
            </Link>
          </View>
        }
      />

      {/* FAB Ajouter */}
      <Link href="/(dashboard)/cages/new" asChild>
        <Pressable style={styles.fab}>
          <Ionicons name="add" size={28} color="white" />
        </Pressable>
      </Link>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { color: '#94A3B8', fontSize: 16 },
  
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: { fontSize: 22, fontWeight: '700', color: '#1E293B' },
  filterBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 4,
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  filterText: { fontSize: 13, color: '#3B82F6', fontWeight: '500' },
  
  statsRow: { 
    flexDirection: 'row', 
    gap: 8, 
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  statChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#E2E8F0',
  },
  statChipActive: { backgroundColor: '#3B82F6' },
  statChipText: { fontSize: 12, color: '#64748B', fontWeight: '500' },
  statChipTextActive: { color: 'white' },
  
  list: { paddingHorizontal: 16, paddingBottom: 100 },
  columnWrapper: { gap: 12, justifyContent: 'space-between' },
  
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    width: CARD_WIDTH,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: '#1E293B', marginBottom: 16 },
  
  cardContent: { gap: 8 },
  statusRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 6,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 13, fontWeight: '600', flex: 1 },
  statusIcon: { 
    width: 28, 
    height: 28, 
    borderRadius: 14, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  
  statusBar: { 
    height: 6, 
    borderRadius: 3, 
    marginTop: 4,
    width: '80%',
  },
  decorLine1: { 
    height: 4, 
    backgroundColor: '#E2E8F0', 
    borderRadius: 2, 
    width: '60%',
    marginTop: 4,
  },
  decorLine2: { 
    height: 4, 
    backgroundColor: '#E2E8F0', 
    borderRadius: 2, 
    width: '40%',
    marginTop: 4,
  },
  
  libererBtn: {
    marginTop: 12,
    backgroundColor: '#F1F5F9',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  libererText: { fontSize: 12, color: '#64748B', fontWeight: '600' },
  
  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 16, color: '#94A3B8' },
  addBtn: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 8,
  },
  addBtnText: { color: 'white', fontWeight: '600' },
  
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
})