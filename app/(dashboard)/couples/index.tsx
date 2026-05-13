import { View, Text, FlatList, Pressable, RefreshControl, StyleSheet } from 'react-native'
import { useCouples } from '@/hooks/useCouples'
import { useState } from 'react'
import { Link, router } from 'expo-router'  // ✅ Ajout de router
import { Ionicons } from '@expo/vector-icons'

function CoupleCard({ couple }: { couple: any }) {
  // Calculer les jours d'incubation
  const joursEcoules = couple.date_formation 
    ? Math.floor((Date.now() - new Date(couple.date_formation).getTime()) / (1000 * 60 * 60 * 24))
    : 0
  const dureeIncubation = 18
  const progression = Math.min(joursEcoules / dureeIncubation, 1)

  return (
    // ✅ RENDU CLIQUABLE avec router.push
    <Pressable 
      style={styles.card}
      onPress={() => router.push(`/(dashboard)/couples/${couple.id}`)}
    >
      {/* Header avec les deux pigeons */}
      <View style={styles.pigeonsRow}>
        {/* Mâle */}
        <View style={styles.pigeonSide}>
          <View style={styles.pigeonHeader}>
            <Ionicons name="male" size={20} color="#0F766E" />
            <Text style={styles.pigeonMatricule}>
              {couple.male_details?.matricule || couple.male}
            </Text>
          </View>
          <Text style={styles.pigeonDetail}>
            ({couple.male_details?.couleur || 'Inconnu'})
          </Text>
        </View>

        {/* Séparateur */}
        <View style={styles.separator}>
          <Ionicons name="heart" size={24} color="#FDA4AF" />
        </View>

        {/* Femelle */}
        <View style={styles.pigeonSide}>
          <View style={styles.pigeonHeader}>
            <Ionicons name="female" size={20} color="#BE123C" />
            <Text style={styles.pigeonMatricule}>
              {couple.femelle_details?.matricule || couple.femelle}
            </Text>
          </View>
          <Text style={styles.pigeonDetail}>
            ({couple.femelle_details?.couleur || 'Inconnue'})
          </Text>
        </View>
      </View>

      {/* Date de formation */}
      <View style={styles.dateRow}>
        <Ionicons name="calendar" size={16} color="#64748B" />
        <Text style={styles.dateText}>
          Accouplé le: {new Date(couple.date_formation).toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
          })}
        </Text>
      </View>

      {/* Barre de progression incubation */}
      <View style={styles.incubationSection}>
        <View style={styles.incubationHeader}>
          <Text style={styles.incubationLabel}>Incubation</Text>
          <Text style={styles.incubationJours}>{joursEcoules}/{dureeIncubation} Jours</Text>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progression * 100}%` }]} />
          {progression >= 1 && (
            <View style={styles.oeufIcon}>
              <Ionicons name="egg" size={16} color="#F59E0B" />
            </View>
          )}
        </View>
      </View>
    </Pressable>
  )
}

export default function CouplesScreen() {
  const { data: couples, isLoading, refetch } = useCouples()
  const [refreshing, setRefreshing] = useState(false)

  const onRefresh = async () => {
    setRefreshing(true)
    await refetch()
    setRefreshing(false)
  }

  if (isLoading) {
    return (
      <View style={styles.center}>
        <Ionicons name="heart" size={48} color="#CBD5E1" />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Suivi des Accouplements</Text>
        {/* ✅ Bouton texte en haut à droite */}
        <Link href="/(dashboard)/couples/new" asChild>
          <Pressable style={styles.newBtn}>
            <Text style={styles.newBtnText}>Nouvel{'\n'}Accouplement</Text>
          </Pressable>
        </Link>
      </View>

      {/* Liste */}
      <FlatList
        data={couples}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => <CoupleCard couple={item} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="heart-outline" size={64} color="#CBD5E1" />
            <Text style={styles.emptyText}>Aucun couple formé</Text>
          </View>
        }
      />

      {/* ✅ FAB Ajouter (comme sur les autres écrans) */}
      <Link href="/(dashboard)/couples/new" asChild>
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
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: { fontSize: 22, fontWeight: '700', color: '#1F2937', flex: 1 },
  newBtn: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  newBtnText: { fontSize: 12, color: '#2563EB', fontWeight: '600', textAlign: 'center' },

  list: { paddingHorizontal: 20, paddingBottom: 100, gap: 16 },

  card: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    activeOpacity: 0.8,
  },

  pigeonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  pigeonSide: { flex: 1 },
  pigeonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  pigeonMatricule: { fontSize: 16, fontWeight: '700', color: '#1F2937' },
  pigeonDetail: { fontSize: 14, color: '#64748B', marginLeft: 26 },

  separator: {
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },

  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  dateText: { fontSize: 14, color: '#374151' },

  incubationSection: { marginTop: 4 },
  incubationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  incubationLabel: { fontSize: 14, color: '#374151', fontWeight: '500' },
  incubationJours: { fontSize: 14, color: '#1F2937', fontWeight: '600' },

  progressBar: {
    height: 12,
    backgroundColor: '#E2E8F0',
    borderRadius: 6,
    overflow: 'hidden',
    position: 'relative',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#22C55E',
    borderRadius: 6,
  },
  oeufIcon: {
    position: 'absolute',
    right: 4,
    top: -2,
  },

  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 16, color: '#94A3B8' },

  // ✅ STYLE FAB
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