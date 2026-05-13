import { View, Text, Pressable, ScrollView, StyleSheet, ActivityIndicator, TextInput } from 'react-native'
import { router } from 'expo-router'
import { useSorties } from '@/hooks/useSorties'
import { usePigeons } from '@/hooks/usePigeons'
import { Ionicons } from '@expo/vector-icons'
import { useState, useMemo } from 'react'
import type { Sortie, Pigeon } from '@/types'

const TYPE_CONFIG: Record<string, { bg: string; text: string; label: string; icon: any }> = {
  vente: { bg: '#CCFBF1', text: '#0F766E', label: 'VENDU', icon: 'pricetag-outline' },
  deces: { bg: '#FEE2E2', text: '#DC2626', label: 'MORT', icon: 'heart-dislike-outline' },
  perte: { bg: '#F1F5F9', text: '#64748B', label: 'PERDU', icon: 'warning-outline' },
}

function TypeBadge({ type }: { type: string }) {
  const config = TYPE_CONFIG[type] || TYPE_CONFIG.perte
  return (
    <View style={[styles.badge, { backgroundColor: config.bg }]}>
      <Text style={[styles.badgeText, { color: config.text }]}>{config.label}</Text>
    </View>
  )
}

export default function SortiesScreen() {
  const [search, setSearch] = useState('')
  const { data: sorties, isLoading } = useSorties()
  const { data: pigeons } = usePigeons()

  const getPigeon = (pigeonId: string): Pigeon | undefined => {
    return pigeons?.find((p: Pigeon) => p.id === pigeonId)
  }

  const stats = useMemo(() => {
    if (!sorties) return { total: 0, ceMois: 0 }
    const now = new Date()
    const ceMois = sorties.filter((s: Sortie) => {
      const d = new Date(s.date_sortie)
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    }).length
    return { total: sorties.length, ceMois }
  }, [sorties])

  const filtered = sorties?.filter((s: Sortie) => {
    const pigeon = getPigeon(s.pigeon)
    if (!search) return true
    return pigeon?.matricule.toLowerCase().includes(search.toLowerCase())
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
          <Text style={styles.title}>Pigeons Sortis</Text>
        </View>

        {/* Search */}
        <View style={styles.searchSection}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={18} color="#94A3B8" />
            <TextInput
              style={styles.searchInput}
              placeholder="Rechercher par matricule..."
              placeholderTextColor="#94A3B8"
              value={search}
              onChangeText={setSearch}
            />
          </View>
        </View>

        {/* CTA */}
        <Pressable 
          style={styles.ctaBtn}
          onPress={() => router.push('/sorties/new')}
        >
          <Ionicons name="add-circle-outline" size={22} color="#FFFFFF" />
          <Text style={styles.ctaText}>Déclarer une Sortie</Text>
        </Pressable>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>TOTAL SORTIS</Text>
            <Text style={styles.statValue}>{stats.total}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>CE MOIS</Text>
            <Text style={[styles.statValue, styles.statValueAccent]}>{stats.ceMois.toString().padStart(2, '0')}</Text>
          </View>
        </View>

        {/* List */}
        <View style={styles.list}>
          {filtered?.map((sortie: Sortie) => {
            const pigeon = getPigeon(sortie.pigeon)
            const dateStr = new Date(sortie.date_sortie).toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })

            return (
              <Pressable
                key={sortie.id}
                style={styles.card}
                onPress={() => router.push(`/sorties/${sortie.id}`)}
              >
                {/* Card Body */}
                <View style={styles.cardBody}>
                  {/* Avatar placeholder */}
                  <View style={styles.avatar}>
                    <Ionicons name="cube-outline" size={28} color="#94A3B8" />
                  </View>

                  <View style={styles.cardContent}>
                    {/* Matricule + Badge */}
                    <View style={styles.cardTop}>
                      <View style={styles.matriculeBox}>
                        <Text style={styles.matricule}>{pigeon?.matricule || '—'}</Text>
                      </View>
                      <TypeBadge type={sortie.type_sortie} />
                    </View>

                    {/* Details */}
                    <View style={styles.details}>
                      {sortie.type_sortie === 'vente' && (
                        <>
                          <Text style={styles.detailLine}>
                            Acheteur: {sortie.acheteur || '—'}
                          </Text>
                          <Text style={styles.detailLine}>
                            Prix: {sortie.prix ? `${parseFloat(sortie.prix).toFixed(2).replace('.', ',')} €` : '—'}
                          </Text>
                        </>
                      )}
                      {sortie.type_sortie === 'deces' && (
                        <>
                          <Text style={styles.detailLine}>
                            Cause: {sortie.cause || '—'}
                          </Text>
                          <Text style={styles.detailLine}>
                            Lieu: {sortie.circonstances || '—'}
                          </Text>
                        </>
                      )}
                      {sortie.type_sortie === 'perte' && (
                        <>
                          <Text style={styles.detailLine}>
                            Concours: {sortie.cause || '—'}
                          </Text>
                          <Text style={styles.detailLine}>
                            Dernier passage: {sortie.circonstances || '—'}
                          </Text>
                        </>
                      )}
                    </View>
                  </View>
                </View>

                {/* Card Footer */}
                <View style={styles.cardFooter}>
                  <View style={styles.footerLeft}>
                    <Ionicons name="calendar-outline" size={16} color="#64748B" />
                    <Text style={styles.footerDate}>{dateStr}</Text>
                  </View>
                  <View style={styles.footerRight}>
                    <Text style={styles.footerAction}>Détails</Text>
                    <Ionicons name="chevron-forward" size={16} color="#0F766E" />
                  </View>
                </View>
              </Pressable>
            )
          })}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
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
  searchSection: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#0F172A',
    height: '100%',
  },
  ctaBtn: {
    marginHorizontal: 16,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F766E',
    borderRadius: 12,
    gap: 10,
    marginBottom: 16,
  },
  ctaText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#0F766E',
  },
  statValueAccent: {
    color: '#92400E',
  },
  list: {
    paddingHorizontal: 16,
    gap: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  cardBody: {
    flexDirection: 'row',
    padding: 14,
    gap: 12,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContent: {
    flex: 1,
    gap: 8,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  matriculeBox: {
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  matricule: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  details: {
    gap: 4,
  },
  detailLine: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  footerDate: {
    fontSize: 14,
    color: '#64748B',
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  footerAction: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F766E',
  },
  bottomSpacer: {
    height: 32,
  },
})