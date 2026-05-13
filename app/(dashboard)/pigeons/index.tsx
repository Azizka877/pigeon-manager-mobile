import { View, Text, FlatList, Pressable, TextInput, RefreshControl, StyleSheet } from 'react-native'
import { usePigeons } from '@/hooks/usePigeons'
import type { Pigeon } from '@/types'  // ✅ Import type
import { useState } from 'react'
import { Link } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

// ✅ CORRIGÉ : Pigeon au lieu de any
function PigeonCard({ pigeon }: { pigeon: Pigeon }) {
  const getStatusConfig = (statut: string) => {
    switch (statut) {
      case 'actif': return { color: '#22C55E', label: 'En forme', dot: '#22C55E' }
      case 'vendu': return { color: '#F59E0B', label: 'Vendu', dot: '#F59E0B' }
      case 'mort': return { color: '#EF4444', label: 'Décédé', dot: '#EF4444' }
      case 'perdu': return { color: '#6B7280', label: 'Perdu', dot: '#6B7280' }
      default: return { color: '#6B7280', label: statut, dot: '#6B7280' }
    }
  }

  const status = getStatusConfig(pigeon.statut)

  const getPlaceholderColor = () => {
    const colors = ['#E2E8F0', '#F1F5F9', '#F8FAFC']
    return colors[pigeon.matricule.length % 3]
  }

  return (
    <Link href={`/(dashboard)/pigeons/${pigeon.id}`} asChild>
      <Pressable style={styles.card}>
        <View style={styles.cardLeft}>
          <View style={[styles.avatar, { backgroundColor: getPlaceholderColor() }]}>
            <Ionicons name="logo-twitter" size={32} color="#64748B" />
          </View>
          
          <View style={styles.info}>
            <Text style={styles.matricule}>{pigeon.matricule}</Text>
            <Text style={styles.details}>
              {pigeon.couleur || 'Non renseigné'}, {pigeon.race}
            </Text>
          </View>
        </View>

        <View style={styles.statusColumn}>
          {pigeon.statut === 'actif' && pigeon.sexe === 'F' && (
            <View style={styles.reproBadge}>
              <View style={[styles.reproDot, { backgroundColor: '#F59E0B' }]} />
              <Text style={styles.reproText}>Reproduction</Text>
            </View>
          )}
          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: status.dot }]} />
            <Text style={[styles.statusText, { color: status.color }]}>
              {status.label}
            </Text>
          </View>
        </View>
      </Pressable>
    </Link>
  )
}

// ✅ CORRIGÉ : Plus de props pigeon inutiles
export default function PigeonsScreen() {
  const { data: pigeons, isLoading, refetch } = usePigeons()
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'M' | 'F' | 'jeunes'>('all')

  const onRefresh = async () => {
    setRefreshing(true)
    await refetch()
    setRefreshing(false)
  }

  const filteredPigeons = pigeons?.filter((pigeon: Pigeon) => {
    const matchesSearch = !search || 
      pigeon.matricule.toLowerCase().includes(search.toLowerCase()) ||
      pigeon.race.toLowerCase().includes(search.toLowerCase())
    
    const matchesFilter = filter === 'all' || 
      (filter === 'M' && pigeon.sexe === 'M') ||
      (filter === 'F' && pigeon.sexe === 'F') ||
      (filter === 'jeunes' && pigeon.age < 1)

    return matchesSearch && matchesFilter
  })

  if (isLoading) {
    return (
      <View style={styles.center}>
        <Ionicons name="logo-twitter" size={48} color="#CBD5E1" />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Liste des Pigeons</Text>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={20} color="#9CA3AF" />
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher un pigeon"
          placeholderTextColor="#9CA3AF"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <View style={styles.filtersRow}>
        <Pressable 
          style={[styles.filterChip, filter === 'all' && styles.filterChipActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>Tous</Text>
        </Pressable>
        <Pressable 
          style={[styles.filterChip, filter === 'M' && styles.filterChipActive]}
          onPress={() => setFilter('M')}
        >
          <Text style={[styles.filterText, filter === 'M' && styles.filterTextActive]}>Mâles</Text>
        </Pressable>
        <Pressable 
          style={[styles.filterChip, filter === 'F' && styles.filterChipActive]}
          onPress={() => setFilter('F')}
        >
          <Text style={[styles.filterText, filter === 'F' && styles.filterTextActive]}>Femelles</Text>
        </Pressable>
        <Pressable 
          style={[styles.filterChip, filter === 'jeunes' && styles.filterChipActive]}
          onPress={() => setFilter('jeunes')}
        >
          <Text style={[styles.filterText, filter === 'jeunes' && styles.filterTextActive]}>Jeunes</Text>
        </Pressable>
      </View>

      <FlatList
        data={filteredPigeons}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => <PigeonCard pigeon={item} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="logo-twitter" size={64} color="#CBD5E1" />
            <Text style={styles.emptyText}>Aucun pigeon trouvé</Text>
          </View>
        }
      />

      <Link href="/(dashboard)/pigeons/new" asChild>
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
  
  title: { fontSize: 28, fontWeight: '700', color: '#1E293B', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E2E8F0',
    marginHorizontal: 20,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 16, color: '#1E293B' },
  
  filtersRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: 'white',
  },
  filterChipActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  filterText: { fontSize: 14, color: '#64748B', fontWeight: '500' },
  filterTextActive: { color: 'white' },
  
  list: { paddingHorizontal: 20, paddingBottom: 100, gap: 12 },
  
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1 },
  matricule: { fontSize: 17, fontWeight: '700', color: '#1E293B' },
  details: { fontSize: 14, color: '#64748B', marginTop: 2 },
  
  statusColumn: { alignItems: 'flex-end', gap: 6 },
  reproBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  reproDot: { width: 8, height: 8, borderRadius: 4 },
  reproText: { fontSize: 12, color: '#F59E0B', fontWeight: '500' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 13, fontWeight: '600' },
  
  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 16, color: '#94A3B8' },
  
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