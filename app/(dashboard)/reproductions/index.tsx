import { View, Text, Pressable, ScrollView, StyleSheet, ActivityIndicator } from 'react-native'
import { router } from 'expo-router'
import { useReproductions } from '@/hooks/useReproductions'
import { useCouples } from '@/hooks/useCouples'
import { Ionicons } from '@expo/vector-icons'
import { useState } from 'react'
import type { Reproduction, Couple } from '@/types'

const FILTERS = [
  { key: 'tout', label: 'TOUT' },
  { key: 'en_cours', label: 'EN COURS' },
  { key: 'eclos', label: 'ÉCLOS' },
  { key: 'echec', label: 'ÉCHEC' },
] as const

function getStatus(reproduction: Reproduction): 'en_cours' | 'eclos' | 'echec' {
  if (reproduction.date_eclosion && reproduction.nombre_jeunes > 0) return 'eclos'
  if (reproduction.date_eclosion && reproduction.nombre_jeunes === 0) return 'echec'
  return 'en_cours'
}

function StatusBadge({ status }: { status: 'en_cours' | 'eclos' | 'echec' }) {
  const config = {
    en_cours: { bg: '#CCFBF1', text: '#0F766E', label: 'EN COURS' },
    eclos: { bg: '#0F766E', text: '#FFFFFF', label: 'ÉCLOS' },
    echec: { bg: '#FEE2E2', text: '#DC2626', label: 'ÉCHEC' },
  }
  const c = config[status]
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      <Text style={[styles.badgeText, { color: c.text }]}>{c.label}</Text>
    </View>
  )
}

export default function ReproductionsScreen() {
  const [activeFilter, setActiveFilter] = useState<string>('tout')
  const { data: reproductions, isLoading } = useReproductions()
  const { data: couples } = useCouples()

  const getCouple = (coupleId: string): Couple | undefined => {
    return couples?.find((c: Couple) => c.id === coupleId)
  }

  const filtered = reproductions?.filter((r: Reproduction) => {
    if (activeFilter === 'tout') return true
    return getStatus(r) === activeFilter
  })

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0F766E" />
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Reproductions</Text>
          <Text style={styles.subtitle}>Suivi de la saison de reproduction en cours.</Text>
        </View>

        {/* Filters */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          style={styles.filtersContainer}
          contentContainerStyle={styles.filtersContent}
        >
          {FILTERS.map((f) => (
            <Pressable
              key={f.key}
              style={[
                styles.filterBtn,
                activeFilter === f.key && styles.filterBtnActive
              ]}
              onPress={() => setActiveFilter(f.key)}
            >
              <Text style={[
                styles.filterText,
                activeFilter === f.key && styles.filterTextActive
              ]}>
                {f.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* List */}
        <View style={styles.list}>
          {filtered?.map((reproduction: Reproduction) => {
            const couple = getCouple(reproduction.couple)
            const status = getStatus(reproduction)
            const datePonte = new Date(reproduction.date_ponte).toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            })

            return (
              <Pressable
                key={reproduction.id}
                style={styles.card}
                onPress={() => router.push(`/reproductions/${reproduction.id}`)}
              >
                {/* Card Header */}
                <View style={styles.cardHeader}>
                  <Text style={styles.cardHeaderLabel}>COUPLE</Text>
                  <StatusBadge status={status} />
                </View>

                {/* Couple Info */}
                <View style={styles.coupleRow}>
                  <View style={styles.pigeonTag}>
                    <Text style={styles.pigeonTagText}>
                      {couple?.male_details?.matricule || '—'}
                    </Text>
                  </View>
                  <Text style={styles.cross}>×</Text>
                  <View style={styles.pigeonTag}>
                    <Text style={styles.pigeonTagText}>
                      {couple?.femelle_details?.matricule || '—'}
                    </Text>
                  </View>
                </View>

                {/* Details */}
                <View style={styles.detailsRow}>
                  <View style={styles.detailBlock}>
                    <Text style={styles.detailLabel}>PONTES</Text>
                    <Text style={styles.detailValue}>{datePonte}</Text>
                  </View>
                  <View style={styles.detailBlock}>
                    {status === 'en_cours' ? (
                      <>
                        <Text style={styles.detailLabel}>ÉCLOSION PRÉVUE</Text>
                        <Text style={[styles.detailValue, styles.detailValueAccent]}>
                          {reproduction.date_eclosion 
                            ? new Date(reproduction.date_eclosion).toLocaleDateString('fr-FR', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                              })
                            : '—'
                          }
                        </Text>
                      </>
                    ) : status === 'eclos' ? (
                      <>
                        <Text style={styles.detailLabel}>ÉCLOS LE</Text>
                        <Text style={[styles.detailValue, styles.detailValueAccent]}>
                          {reproduction.date_eclosion 
                            ? new Date(reproduction.date_eclosion).toLocaleDateString('fr-FR', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                              })
                            : '—'
                          }
                        </Text>
                      </>
                    ) : (
                      <>
                        <Text style={styles.detailLabel}>RAISON</Text>
                        <Text style={[styles.detailValue, styles.detailValueError]}>
                          {reproduction.notes || 'Échec'}
                        </Text>
                      </>
                    )}
                  </View>
                </View>

                {/* Footer */}
                <View style={styles.cardFooter}>
                  {status === 'eclos' && reproduction.nombre_jeunes > 0 ? (
                    <View style={styles.footerLeft}>
                      <Ionicons name="egg-outline" size={18} color="#0F766E" />
                      <Text style={styles.footerText}>
                        {reproduction.nombre_jeunes} pigeon{reproduction.nombre_jeunes > 1 ? 'neaux' : 'neau'} bagué{reproduction.nombre_jeunes > 1 ? 's' : ''}
                      </Text>
                    </View>
                  ) : (
                    <View style={styles.footerLeft} />
                  )}
                  <View style={styles.footerRight}>
                    <Text style={styles.footerAction}>
                      {status === 'eclos' ? 'SUIVI' : 'DÉTAILS'}
                    </Text>
                    <Ionicons name="chevron-forward" size={16} color="#0F766E" />
                  </View>
                </View>
              </Pressable>
            )
          })}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* FAB */}
      <Pressable 
        style={styles.fab}
        onPress={() => router.push('/reproductions/new')}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
  },
  filtersContainer: {
    maxHeight: 52,
    marginBottom: 8,
  },
  filtersContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 24,
    backgroundColor: '#E2E8F0',
  },
  filterBtnActive: {
    backgroundColor: '#0F766E',
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  list: {
    paddingHorizontal: 16,
    gap: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardHeaderLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  coupleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  pigeonTag: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pigeonTagText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  cross: {
    fontSize: 16,
    color: '#94A3B8',
    fontWeight: '600',
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 12,
    marginBottom: 12,
  },
  detailBlock: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  detailValueAccent: {
    color: '#0F766E',
  },
  detailValueError: {
    color: '#DC2626',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 12,
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  footerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  footerAction: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F766E',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 100,
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#0F766E',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  bottomSpacer: {
    height: 120,
  },
})