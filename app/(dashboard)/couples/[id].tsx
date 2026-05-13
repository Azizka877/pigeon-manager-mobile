import { View, Text, ScrollView, Pressable, StyleSheet, Alert } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import { useCouple } from '@/hooks/useCouples'
import { useReproductions } from '@/hooks/useReproductions'
import { useState } from 'react'
import { Ionicons } from '@expo/vector-icons'
import { Link } from 'expo-router'

function PigeonCard({ pigeon, sexe }: { pigeon: any; sexe: 'M' | 'F' }) {
  return (
    <Link href={`/(dashboard)/pigeons/${pigeon.id}`} asChild>
      <Pressable style={styles.pigeonCard}>
        {/* Image placeholder */}
        <View style={[styles.pigeonImage, { backgroundColor: sexe === 'M' ? '#F0FDFA' : '#FFF1F2' }]}>
          <Ionicons name="logo-twitter" size={48} color={sexe === 'M' ? '#0F766E' : '#BE123C'} />
        </View>
        
        {/* Badge sexe */}
        <View style={[styles.sexeBadge, { backgroundColor: sexe === 'M' ? '#0F766E' : '#BE123C' }]}>
          <Text style={styles.sexeBadgeText}>{sexe === 'M' ? 'MALE' : 'FEMALE'}</Text>
        </View>

        {/* Info */}
        <View style={styles.pigeonInfo}>
          <Text style={styles.pigeonMatricule}>{pigeon.matricule}</Text>
          <Text style={styles.pigeonNom}>{pigeon.race}</Text>
          <Text style={styles.pigeonDetail}>{pigeon.couleur || 'Non renseigné'}</Text>
          
          <View style={styles.pigeonMeta}>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>AGE</Text>
              <Text style={styles.metaValue}>{pigeon.age} yrs</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>LINEAGE</Text>
              <Text style={styles.metaValue}>{pigeon.race}</Text>
            </View>
          </View>
        </View>
      </Pressable>
    </Link>
  )
}

function StatCard({ label, value, color = '#0F766E' }: { label: string; value: string; color?: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </View>
  )
}

function ReproductionRow({ repro }: { repro: any }) {
  return (
    <View style={styles.reproRow}>
      <View style={styles.reproCell}>
        <Text style={styles.reproDate}>
          {new Date(repro.date_ponte).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </Text>
      </View>
      <View style={styles.reproCell}>
        <Text style={styles.reproDate}>
          {repro.date_eclosion 
            ? new Date(repro.date_eclosion).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
            : '-'
          }
        </Text>
      </View>
      <View style={styles.reproCell}>
        <View style={styles.offspringRow}>
          {Array.from({ length: repro.nombre_jeunes }).map((_, i) => (
            <View key={i} style={[styles.offspringBadge, { backgroundColor: '#DCFCE7' }]}>
              <Text style={styles.offspringText}>P{i + 1}</Text>
            </View>
          ))}
          {repro.nombre_oeufs - repro.nombre_jeunes > 0 && (
            <View style={[styles.offspringBadge, { backgroundColor: '#FEE2E2' }]}>
              <Text style={[styles.offspringText, { color: '#DC2626' }]}>×</Text>
            </View>
          )}
        </View>
      </View>
      <View style={styles.reproCell}>
        <View style={[styles.statusBadge, { backgroundColor: repro.date_eclosion ? '#DCFCE7' : '#FEF3C7' }]}>
          <Text style={[styles.statusText, { color: repro.date_eclosion ? '#166534' : '#92400E' }]}>
            {repro.date_eclosion ? 'SUC' : 'PEN'}
          </Text>
        </View>
      </View>
    </View>
  )
}

export default function CoupleDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: couple, isLoading } = useCouple(id)
  const { data: reproductions } = useReproductions()
  const [activeTab, setActiveTab] = useState<'overview' | 'history'>('overview')

  if (isLoading) {
    return (
      <View style={styles.center}>
        <Ionicons name="heart" size={48} color="#CBD5E1" />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    )
  }

  if (!couple) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle" size={48} color="#EF4444" />
        <Text style={styles.errorText}>Couple non trouvé</Text>
      </View>
    )
  }

  const coupleReproductions = reproductions?.filter(r => r.couple === id) || []
  const totalEggs = coupleReproductions.reduce((sum, r) => sum + r.nombre_oeufs, 0)
  const totalHatched = coupleReproductions.reduce((sum, r) => sum + r.nombre_jeunes, 0)
  const successRate = totalEggs > 0 ? ((totalHatched / totalEggs) * 100).toFixed(1) : '0'

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={20} color="#0F766E" />
            <Text style={styles.backText}>Back to Couples</Text>
          </Pressable>
          
          <Text style={styles.title}>Couple #{couple.id.slice(0, 8)}</Text>
          
          <View style={styles.headerMeta}>
            <View style={[styles.badge, { backgroundColor: '#DCFCE7' }]}>
              <Text style={[styles.badgeText, { color: '#166534' }]}>ACTIVE BREEDING</Text>
            </View>
            <Text style={styles.formedDate}>
              Formed on {new Date(couple.date_formation).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </Text>
          </View>

          {/* Actions */}
          <View style={styles.actionsRow}>
            <Pressable style={styles.actionBtnPrimary}>
              <Ionicons name="egg" size={20} color="white" />
              <Text style={styles.actionBtnPrimaryText}>Register{'\n'}Hatching</Text>
            </Pressable>
            <Pressable 
              style={styles.actionBtnDanger}
              onPress={() => Alert.alert('Rompre le couple', 'Confirmer ?')}
            >
              <Ionicons name="close-circle" size={20} color="#DC2626" />
              <Text style={styles.actionBtnDangerText}>Split{'\n'}Couple</Text>
            </Pressable>
          </View>
        </View>

        {/* Pigeons */}
        {couple.male_details && (
          <PigeonCard pigeon={couple.male_details} sexe="M" />
        )}
        {couple.femelle_details && (
          <PigeonCard pigeon={couple.femelle_details} sexe="F" />
        )}

        {/* Stats */}
        <View style={styles.statsGrid}>
          <StatCard label="DATE FORMED" value={new Date(couple.date_formation).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: '2-digit' })} />
          <StatCard label="TOTAL EGGS" value={totalEggs.toString()} />
          <StatCard label="TOTAL HATCHED" value={totalHatched.toString()} />
          <StatCard label="SUCCESS RATE" value={`${successRate}% ↗`} color="#0F766E" />
        </View>

        {/* Reproduction History */}
        <View style={styles.historySection}>
          <View style={styles.historyHeader}>
            <Text style={styles.historyTitle}>Reproduction{'\n'}History</Text>
            <View style={styles.clutchesBadge}>
              <Text style={styles.clutchesNumber}>{coupleReproductions.length}</Text>
              <Text style={styles.clutchesLabel}>CLUTCHES{'\n'}TOTAL</Text>
            </View>
          </View>

          {/* Table header */}
          <View style={styles.tableHeader}>
            <Text style={styles.tableHeaderText}>Laying{'\n'}Date</Text>
            <Text style={styles.tableHeaderText}>Hatching{'\n'}Date</Text>
            <Text style={styles.tableHeaderText}>Offspring</Text>
            <Text style={styles.tableHeaderText}>Status</Text>
          </View>

          {/* Table rows */}
          {coupleReproductions.map(repro => (
            <ReproductionRow key={repro.id} repro={repro} />
          ))}

          {coupleReproductions.length === 0 && (
            <Text style={styles.emptyText}>Aucune reproduction enregistrée</Text>
          )}

          <Pressable style={styles.viewAllBtn}>
            <Text style={styles.viewAllText}>View All Records ↗</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FDFA' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { color: '#94A3B8', fontSize: 16 },
  errorText: { color: '#EF4444', fontSize: 16 },

  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  backText: { fontSize: 14, color: '#0F766E', fontWeight: '500' },
  title: { fontSize: 28, fontWeight: '700', color: '#1F2937', marginBottom: 8 },
  headerMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeText: { fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },
  formedDate: { fontSize: 14, color: '#6B7280' },

  actionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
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
  actionBtnPrimaryText: { color: 'white', fontSize: 13, fontWeight: '600', textAlign: 'center' },
  actionBtnDanger: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  actionBtnDangerText: { color: '#DC2626', fontSize: 13, fontWeight: '600', textAlign: 'center' },

  pigeonCard: {
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  pigeonImage: {
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sexeBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  sexeBadgeText: { color: 'white', fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  pigeonInfo: { padding: 16 },
  pigeonMatricule: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  pigeonNom: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 2,
  },
  pigeonDetail: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
  },
  pigeonMeta: {
    flexDirection: 'row',
    gap: 24,
  },
  metaItem: {},
  metaLabel: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  metaValue: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginHorizontal: 20,
    marginBottom: 20,
  },
  statCard: {
    width: '47%',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    elevation: 1,
  },
  statLabel: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
  },

  historySection: {
    marginHorizontal: 20,
    marginBottom: 40,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  historyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
  },
  clutchesBadge: {
    alignItems: 'flex-end',
  },
  clutchesNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F766E',
  },
  clutchesLabel: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '600',
    letterSpacing: 0.5,
    textAlign: 'right',
  },

  tableHeader: {
    flexDirection: 'row',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tableHeaderText: {
    flex: 1,
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '600',
    letterSpacing: 0.3,
  },

  reproRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  reproCell: { flex: 1 },
  reproDate: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 20,
  },
  offspringRow: {
    flexDirection: 'row',
    gap: 4,
  },
  offspringBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  offspringText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#166534',
  },

  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },

  emptyText: {
    textAlign: 'center',
    color: '#94A3B8',
    paddingVertical: 20,
  },

  viewAllBtn: {
    marginTop: 16,
    alignItems: 'center',
  },
  viewAllText: {
    fontSize: 14,
    color: '#0F766E',
    fontWeight: '600',
  },
})