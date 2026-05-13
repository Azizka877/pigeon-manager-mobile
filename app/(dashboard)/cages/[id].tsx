import { View, Text, ScrollView, Pressable, StyleSheet, Alert } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import { useCage, useLibererCage } from '@/hooks/useCages'
import { useState } from 'react'
import { Ionicons } from '@expo/vector-icons'
import { Link } from 'expo-router'

function PigeonRow({ pigeon, sexe }: { pigeon: any; sexe: 'M' | 'F' }) {
  return (
    <Link href={`/(dashboard)/pigeons/${pigeon.id}`} asChild>
      <Pressable style={styles.pigeonRow}>
        <View style={[styles.pigeonIcon, { backgroundColor: sexe === 'M' ? '#5EEAD4' : '#FDA4AF' }]}>
          <Ionicons name={sexe === 'M' ? 'male' : 'female'} size={24} color={sexe === 'M' ? '#0F766E' : '#BE123C'} />
        </View>
        <View style={styles.pigeonInfo}>
          <Text style={styles.pigeonLabel}>{sexe === 'M' ? 'Mâle' : 'Femelle'}</Text>
          <Text style={styles.pigeonMatricule}>{pigeon.matricule}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
      </Pressable>
    </Link>
  )
}

function HistoriqueItem({ date, description, isFirst }: { date: string; description: string; isFirst?: boolean }) {
  return (
    <View style={styles.historiqueRow}>
      <View style={styles.timeline}>
        <View style={[styles.timelineDot, isFirst && styles.timelineDotActive]} />
        {!isFirst && <View style={styles.timelineLine} />}
      </View>
      <View style={styles.historiqueContent}>
        <Text style={styles.historiqueDate}>{date}</Text>
        <Text style={styles.historiqueDesc}>{description}</Text>
      </View>
    </View>
  )
}

export default function CageDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: cage, isLoading } = useCage(id)
  const libererMutation = useLibererCage()
  const [showOccupationModal, setShowOccupationModal] = useState(false)

  if (isLoading) {
    return (
      <View style={styles.center}>
        <Ionicons name="grid" size={48} color="#CBD5E1" />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    )
  }

  if (!cage) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle" size={48} color="#EF4444" />
        <Text style={styles.errorText}>Cage non trouvée</Text>
      </View>
    )
  }

  const getStatusConfig = () => {
    switch (cage.statut_actuel) {
      case 'libre': return { label: 'LIBRE', color: '#22C55E', bg: '#DCFCE7' }
      case 'seul': return { label: 'OCCUPÉE PAR UN PIGEON', color: '#F97316', bg: '#FFEDD5' }
      case 'couple': return { label: 'OCCUPÉE PAR UN COUPLE', color: '#3B82F6', bg: '#DBEAFE' }
      default: return { label: (cage.statut_actuel as string).toUpperCase(), color: '#6B7280', bg: '#F3F4F6' }
    }
  }

  const status = getStatusConfig()

  const handleLiberer = () => {
    Alert.alert(
      'Libérer la cage',
      `Voulez-vous libérer la cage ${cage.numero} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        { 
          text: 'Libérer', 
          style: 'destructive',
          onPress: () => libererMutation.mutate(cage.id)
        }
      ]
    )
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Cage {cage.numero}</Text>
          <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
            <Ionicons 
              name={cage.statut_actuel === 'couple' ? 'people' : cage.statut_actuel === 'seul' ? 'person' : 'checkmark'} 
              size={14} 
              color={status.color} 
            />
            <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
          </View>
        </View>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="close" size={28} color="#374151" />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>
        {/* Pigeons section */}
        {cage.occupation_actuelle && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>PIGEONS</Text>
            
            {cage.occupation_actuelle.type === 'seul' && cage.occupation_actuelle.pigeon && (
              <PigeonRow pigeon={cage.occupation_actuelle.pigeon} sexe={cage.occupation_actuelle.pigeon.sexe} />
            )}
            
            {cage.occupation_actuelle.type === 'couple' && cage.occupation_actuelle.couple && (
              <>
                {cage.occupation_actuelle.couple.male_details && (
                  <PigeonRow pigeon={cage.occupation_actuelle.couple.male_details} sexe="M" />
                )}
                {cage.occupation_actuelle.couple.femelle_details && (
                  <PigeonRow pigeon={cage.occupation_actuelle.couple.femelle_details} sexe="F" />
                )}
              </>
            )}
          </View>
        )}

        {/* Historique */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLabel}>HISTORIQUE RÉCENT</Text>
            <Pressable>
              <Text style={styles.seeAll}>Voir historique complet</Text>
            </Pressable>
          </View>

          <HistoriqueItem 
            date="12/03/2025" 
            description="Couple affecté à la Cage A03 par le Manager."
            isFirst 
          />
          <HistoriqueItem 
            date="05/03/2025" 
            description="Nettoyage et désinfection de la cage."
          />
        </View>

        {/* Stats cards */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Occupation</Text>
            <Text style={styles.statValue}>14 Jours</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Status Santé</Text>
            <View style={styles.santeRow}>
              <Ionicons name="checkmark-circle" size={20} color="#0F766E" />
              <Text style={styles.santeText}>Optimal</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Footer actions */}
      <View style={styles.footer}>
        {cage.statut_actuel === 'libre' ? (
          <View style={styles.actionsRow}>
            <Pressable 
  style={styles.actionBtnSecondary}
  onPress={() => router.push(`/(dashboard)/cages/${cage.id}/occuper?type=seul`)}
>
  <Ionicons name="person-add" size={20} color="#374151" />
  <Text style={styles.actionBtnSecondaryText}>AFFECTER{'\n'}PIGEON</Text>
</Pressable>

           <Pressable 
  style={styles.actionBtnPrimary}
  onPress={() => router.push(`/(dashboard)/cages/${cage.id}/occuper?type=couple`)}
>
  <Ionicons name="heart" size={20} color="white" />
  <Text style={styles.actionBtnPrimaryText}>AFFECTER{'\n'}COUPLE</Text>
</Pressable>
          </View>
        ) : (
          <Pressable style={styles.libererBtn} onPress={handleLiberer}>
            <Ionicons name="exit" size={20} color="#DC2626" />
            <Text style={styles.libererText}>LIBÉRER LA CAGE</Text>
          </Pressable>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { color: '#94A3B8', fontSize: 16 },
  errorText: { color: '#EF4444', fontSize: 16 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: { fontSize: 32, fontWeight: '700', color: '#1F2937' },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  statusText: { fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },

  scroll: { flex: 1 },

  section: { paddingHorizontal: 20, paddingTop: 20 },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
    letterSpacing: 1,
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  seeAll: { fontSize: 13, color: '#0F766E', fontWeight: '600' },

  pigeonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  pigeonIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pigeonInfo: { flex: 1 },
  pigeonLabel: { fontSize: 14, color: '#6B7280', marginBottom: 2 },
  pigeonMatricule: { fontSize: 16, fontWeight: '600', color: '#1F2937' },

  historiqueRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  timeline: {
    width: 24,
    alignItems: 'center',
    marginRight: 12,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#CBD5E1',
    borderWidth: 2,
    borderColor: 'white',
  },
  timelineDotActive: { backgroundColor: '#0F766E' },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#E5E7EB',
    marginTop: 4,
  },
  historiqueContent: { flex: 1 },
  historiqueDate: { fontSize: 16, fontWeight: '600', color: '#1F2937', marginBottom: 4 },
  historiqueDesc: { fontSize: 14, color: '#6B7280', lineHeight: 20 },

  statsRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#F0FDFA',
    borderRadius: 12,
    padding: 16,
  },
  statLabel: { fontSize: 12, color: '#94A3B8', fontWeight: '600', marginBottom: 8 },
  statValue: { fontSize: 24, fontWeight: '700', color: '#1F2937' },
  santeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  santeText: { fontSize: 20, fontWeight: '700', color: '#0F766E' },

  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: 'white',
  },
  actionsRow: { flexDirection: 'row', gap: 12 },
  actionBtnSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    paddingVertical: 14,
  },
  actionBtnSecondaryText: { fontSize: 12, fontWeight: '700', color: '#374151', textAlign: 'center' },
  actionBtnPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0F766E',
    borderRadius: 12,
    paddingVertical: 14,
  },
  actionBtnPrimaryText: { fontSize: 12, fontWeight: '700', color: 'white', textAlign: 'center' },
  
  libererBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 2,
    borderColor: '#DC2626',
    borderRadius: 12,
    paddingVertical: 16,
  },
  libererText: { fontSize: 14, fontWeight: '700', color: '#DC2626', letterSpacing: 0.5 },
})